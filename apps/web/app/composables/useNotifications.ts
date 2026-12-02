export type NotificationTone = 'warning' | 'success' | 'error' | 'info'

export interface AppNotification {
  id: string
  tone: NotificationTone
  title: string
  reason: string
  timestamp: string
  to?: string
  read: boolean
  source: 'api' | 'live'
}

interface RecommendationItem {
  id: string
  topic: string
  activity_title: string
  status: 'pending' | 'in_progress' | 'completed'
  updated_at?: string
  created_at?: string
}

interface CourseItem {
  id: string
  title: string
  code: string
  status?: string
  enrollment_status?: string | null
}

interface CourseAnalyticsSummary {
  course?: { id: string; title?: string; code?: string }
  summary?: { open_recommendations?: number; students_enrolled?: number }
  weakest_topic?: { topic: string; average_mastery: number | null; alert: boolean } | null
}

const formatTimeShort = (iso?: string) => {
  if (!iso) {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString([], { day: '2-digit', month: '2-digit' }) +
    ' · ' +
    date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const readStorageKey = (uid: string) => `am_read_notifications_${uid}`

const loadReadIds = (uid: string): Set<string> => {
  if (typeof window === 'undefined' || !uid) return new Set()
  try {
    const raw = localStorage.getItem(readStorageKey(uid))
    if (!raw) return new Set()
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set()
  } catch {
    return new Set()
  }
}

const saveReadIds = (uid: string, ids: Set<string>) => {
  if (typeof window === 'undefined' || !uid) return
  try {
    localStorage.setItem(readStorageKey(uid), JSON.stringify(Array.from(ids).slice(-100)))
  } catch {
    // Ignore storage write failures
  }
}

export const useNotifications = () => {
  const authStore = useAuthStore()
  const { request } = useApi()
  const { playNotify } = useUiSound()

  const items = useState<AppNotification[]>('am_notifications_items', () => [])
  const loading = useState<boolean>('am_notifications_loading', () => false)
  const loadedForUid = useState<string>('am_notifications_uid', () => '')
  const ringing = useState<boolean>('am_notifications_ringing', () => false)

  const unreadCount = computed(() => items.value.filter((item) => !item.read).length)

  const triggerBellRing = () => {
    ringing.value = true
    setTimeout(() => {
      ringing.value = false
    }, 700)
  }

  const refreshNotifications = async () => {
    const uid = authStore.user?.uid
    if (!authStore.isAuthenticated || !uid) return

    loading.value = true
    const readIds = loadReadIds(uid)
    const apiItems: AppNotification[] = []

    try {
      if (authStore.isStudent) {
        const [recsRes, coursesRes] = await Promise.allSettled([
          request<RecommendationItem[]>('/api/v1/recommendations'),
          request<CourseItem[]>('/api/v1/courses')
        ])

        if (recsRes.status === 'fulfilled') {
          for (const rec of recsRes.value.slice(0, 6)) {
            const tone: NotificationTone =
              rec.status === 'pending' ? 'warning' : rec.status === 'in_progress' ? 'info' : 'success'
            const title =
              rec.status === 'pending'
                ? 'Recomendación pendiente'
                : rec.status === 'in_progress'
                  ? 'Refuerzo en progreso'
                  : 'Actividad completada'
            const id = `rec-${rec.id}-${rec.status}`
            apiItems.push({
              id,
              tone,
              title,
              reason: `${rec.topic}: ${rec.activity_title}`,
              timestamp: formatTimeShort(rec.updated_at || rec.created_at),
              to: '/student/progress',
              read: readIds.has(id) || rec.status === 'completed',
              source: 'api'
            })
          }
        }

        if (coursesRes.status === 'fulfilled') {
          const available = coursesRes.value.filter((c) => !c.enrollment_status).slice(0, 3)
          for (const course of available) {
            const id = `course-avail-${course.id}`
            apiItems.push({
              id,
              tone: 'info',
              title: 'Curso disponible para inscripción',
              reason: `${course.code} · ${course.title}`,
              timestamp: 'Catálogo',
              to: '/student/courses',
              read: readIds.has(id),
              source: 'api'
            })
          }
        }
      } else if (authStore.isTeacher) {
        const courses = await request<CourseItem[]>('/api/v1/courses')
        const activeCourses = courses.filter((c) => !c.status || c.status === 'active').slice(0, 4)

        if (activeCourses.length === 0) {
          const id = 'teacher-empty-courses'
          apiItems.push({
            id,
            tone: 'info',
            title: 'Crea tu primer curso',
            reason: 'Registra una asignatura y sus unidades para activar el banco de preguntas.',
            timestamp: 'Inicio',
            to: '/teacher/courses',
            read: readIds.has(id),
            source: 'api'
          })
        } else {
          const analyticsResults = await Promise.allSettled(
            activeCourses.map((c) => request<CourseAnalyticsSummary>(`/api/v1/courses/${c.id}/analytics`))
          )

          analyticsResults.forEach((res, idx) => {
            const course = activeCourses[idx]
            if (!course || res.status !== 'fulfilled') return
            const data = res.value

            if (data.weakest_topic?.alert) {
              const id = `alert-${course.id}-${data.weakest_topic.topic}`
              const avg = data.weakest_topic.average_mastery ?? 0
              apiItems.push({
                id,
                tone: 'error',
                title: `Alerta de dominio en ${course.code}`,
                reason: `Tema "${data.weakest_topic.topic}" con promedio ${avg}%. Conviene reforzar preguntas.`,
                timestamp: 'Analítica',
                to: `/teacher/questions?courseId=${course.id}`,
                read: readIds.has(id),
                source: 'api'
              })
            }

            const openRecs = data.summary?.open_recommendations || 0
            if (openRecs > 0) {
              const id = `open-recs-${course.id}-${openRecs}`
              apiItems.push({
                id,
                tone: 'warning',
                title: `Refuerzos activos en ${course.code}`,
                reason: `${openRecs} recomendación(es) pendientes o en progreso en el grupo.`,
                timestamp: 'Seguimiento',
                to: '/teacher/courses',
                read: readIds.has(id),
                source: 'api'
              })
            }
          })
        }
      }

      const liveItems = items.value.filter((item) => item.source === 'live')
      const seen = new Set(liveItems.map((item) => item.id))
      items.value = [...liveItems, ...apiItems.filter((item) => !seen.has(item.id))].slice(0, 12)
      loadedForUid.value = uid
    } catch {
      // Keep existing notifications if refresh fails transiently
    } finally {
      loading.value = false
    }
  }

  const pushNotification = (input: {
    tone: NotificationTone
    title: string
    reason: string
    to?: string
    sound?: boolean
  }) => {
    const entry: AppNotification = {
      id: `live-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      tone: input.tone,
      title: input.title,
      reason: input.reason,
      timestamp: formatTimeShort(),
      to: input.to,
      read: false,
      source: 'live'
    }
    items.value = [entry, ...items.value].slice(0, 12)
    triggerBellRing()
    if (input.sound) playNotify()
  }

  const markRead = (id: string) => {
    const uid = authStore.user?.uid
    items.value = items.value.map((item) => (item.id === id ? { ...item, read: true } : item))
    if (uid) {
      const readIds = loadReadIds(uid)
      readIds.add(id)
      saveReadIds(uid, readIds)
    }
  }

  const markAllRead = () => {
    const uid = authStore.user?.uid
    const readIds = uid ? loadReadIds(uid) : new Set<string>()
    items.value = items.value.map((item) => {
      readIds.add(item.id)
      return { ...item, read: true }
    })
    if (uid) saveReadIds(uid, readIds)
  }

  const clearNotifications = () => {
    items.value = []
    loadedForUid.value = ''
  }

  return {
    notifications: items,
    notificationsLoading: loading,
    notificationsLoadedUid: loadedForUid,
    bellRinging: ringing,
    unreadCount,
    refreshNotifications,
    pushNotification,
    markRead,
    markAllRead,
    clearNotifications
  }
}
