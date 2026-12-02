<template>
  <div class="space-y-6">
    <!-- Cabecera + selector de curso -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-end justify-between am-fade-up">
      <div>
        <h1 class="text-3xl font-extrabold text-[#333333] tracking-tight">
          Mi <span class="text-[#005bbd]">progreso</span>
        </h1>
        <p class="text-sm font-medium text-[#003770]/80 mt-1">
          Consulta tu dominio por tema, historial de intentos y actividades recomendadas.
        </p>
      </div>
      <select
        v-if="courses.length"
        v-model="selectedCourseId"
        aria-label="Seleccionar curso para ver progreso"
        class="am-input-pill w-full sm:w-80 px-4 py-2.5 text-sm font-medium text-[#333333] bg-white"
        @change="onCourseSelect"
      >
        <option v-for="item in courses" :key="item.id" :value="item.id">{{ item.code }} · {{ item.title }}</option>
      </select>
    </div>

    <div v-if="pageError" class="cb-card border-l-8 border-[#f00717] p-4">
      <div class="flex items-center gap-2">
        <span v-if="pageError.status" class="px-2.5 py-0.5 rounded-full bg-[#f00717] text-white font-mono text-xs font-bold">
          HTTP {{ pageError.status }}
        </span>
        <span class="font-bold text-sm text-[#333333]">{{ pageError.code }}</span>
      </div>
      <p class="mt-1 text-sm text-[#686869]">{{ pageError.message }}</p>
    </div>

    <div v-if="loadingCourses" class="cb-card flex justify-center p-12">
      <span class="loading loading-spinner loading-lg text-[#007afc]"></span>
    </div>

    <div v-else-if="courses.length === 0" class="cb-card space-y-4 p-8 text-center">
      <p class="text-sm text-[#686869]">Aún no tienes cursos inscritos para consultar el progreso.</p>
      <NuxtLink to="/student/courses" class="am-btn-cta px-5 py-2 text-sm">Explorar cursos</NuxtLink>
    </div>

    <template v-else>
      <div v-if="loadingProgress" class="cb-card flex justify-center p-10">
        <span class="loading loading-spinner loading-lg text-[#007afc]"></span>
      </div>

      <template v-else-if="selectedCourse">
        <!-- Dominio por tema -->
        <section class="space-y-3 am-fade-up am-delay-1">
          <h2 class="text-lg font-bold text-[#333333]">Dominio por tema</h2>
          <div class="grid gap-4 md:grid-cols-2">
            <article v-for="topic in selectedCourse.topics" :key="topic" class="cb-card am-card-hover space-y-3 p-5">
              <div class="flex items-center justify-between gap-2">
                <h3 class="font-bold text-[#333333]">{{ topic }}</h3>
                <span
                  v-if="profileForTopic(topic)"
                  class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold text-white"
                  :class="masteryBadgeClass(profileForTopic(topic)!.level)"
                >
                  {{ masteryLabel(profileForTopic(topic)!.level) }}
                </span>
                <span v-else class="am-chip-muted">Sin evaluar</span>
              </div>
              <div class="flex items-center gap-3">
                <div class="flex-1 h-2.5 rounded-full bg-[#e6e7e9] overflow-hidden">
                  <div
                    class="h-full rounded-full transition-all duration-500 ease-out"
                    :class="profileForTopic(topic) ? masteryBarClass(profileForTopic(topic)!.level) : 'bg-[#007afc]'"
                    :style="{ width: `${profileForTopic(topic)?.mastery_score || 0}%` }"
                  ></div>
                </div>
                <span class="w-12 text-right text-sm font-bold text-[#333333]">
                  {{ profileForTopic(topic) ? `${profileForTopic(topic)!.mastery_score}%` : '—' }}
                </span>
              </div>
              <p v-if="profileForTopic(topic)" class="text-xs text-[#686869]">
                {{ profileForTopic(topic)!.total_attempts }} intentos · última actualización
                {{ formatDate(profileForTopic(topic)!.updated_at) }}
              </p>
              <p v-else class="text-xs text-[#686869]">Presenta el examen para obtener tu primer resultado.</p>
            </article>
          </div>
        </section>

        <!-- Recomendaciones estilo tarjetas de notificación Figma -->
        <section class="space-y-3 am-fade-up am-delay-2">
          <h2 class="text-lg font-bold text-[#333333]">Recomendaciones de refuerzo</h2>
          <div v-if="recommendations.length === 0" class="cb-card p-6 text-sm text-[#686869]">
            Todavía no hay recomendaciones. Presenta el examen para que el sistema adapte las actividades a tu resultado.
          </div>
          <article
            v-for="recommendation in recommendations"
            :key="recommendation.id"
            class="cb-card am-card-hover overflow-hidden flex items-stretch"
          >
            <div class="w-3 shrink-0" :class="recommendationAccentClass(recommendation.status)"></div>
            <div class="flex-1 p-5 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="px-3 py-1 rounded-full text-xs font-semibold bg-[#005bbd] text-white">
                    {{ recommendation.topic }}
                  </span>
                  <span class="am-chip-muted">Nivel {{ recommendation.recommended_level }}</span>
                </div>
                <span
                  class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold text-white"
                  :class="recommendationStatusClass(recommendation.status)"
                >
                  {{ recommendationStatusLabel(recommendation.status) }}
                </span>
              </div>
              <h3 class="font-bold text-base text-[#333333]">{{ recommendation.activity_title }}</h3>
              <p class="text-sm text-[#333333]">{{ recommendation.activity_description }}</p>
              <p class="rounded-[14px] bg-[#f4f7fe] p-3.5 text-sm text-[#003770] font-medium">
                {{ recommendation.explanation }}
              </p>
              <button
                v-if="nextStatus(recommendation.status)"
                type="button"
                class="am-btn-cta px-4 py-2 text-xs"
                :disabled="updatingRecommendationId === recommendation.id"
                @click="advanceRecommendation(recommendation)"
              >
                <span v-if="updatingRecommendationId === recommendation.id" class="loading loading-spinner loading-xs"></span>
                {{ recommendation.status === 'pending' ? 'Marcar en progreso' : 'Marcar completada' }}
              </button>
            </div>
          </article>
        </section>

        <!-- Historial de intentos con tabla azul Figma -->
        <section class="space-y-3 am-fade-up am-delay-3">
          <h2 class="text-lg font-bold text-[#333333]">Historial de intentos</h2>
          <div v-if="attempts.length === 0" class="cb-card p-6 text-sm text-[#686869]">
            Aún no has presentado evaluaciones en este curso.
          </div>
          <div v-else class="am-table-card">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="am-table-head text-sm font-semibold">
                    <th class="py-3.5 px-5">Fecha</th>
                    <th class="py-3.5 px-4">Intento</th>
                    <th class="py-3.5 px-4">Calificación</th>
                    <th class="py-3.5 px-5">Aciertos</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#e6e7e9] text-sm">
                  <tr v-for="attempt in attempts" :key="attempt.id" class="hover:bg-[#f4f7fe]/70 transition-colors">
                    <td class="py-3.5 px-5 whitespace-nowrap">
                      <span class="am-chip-muted">{{ formatDate(attempt.submitted_at) }}</span>
                    </td>
                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <span class="am-chip font-semibold">#{{ attempt.attempt_number }}</span>
                    </td>
                    <td class="py-3.5 px-4 whitespace-nowrap font-bold text-[#005bbd]">
                      {{ attempt.score }}%
                    </td>
                    <td class="py-3.5 px-5 whitespace-nowrap">
                      <span class="am-chip">{{ attempt.correct_count }}/{{ attempt.total_questions }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
type MasteryLevel = 'requiere_refuerzo' | 'en_progreso' | 'dominado'
type RecommendationStatus = 'pending' | 'in_progress' | 'completed'

interface StudentCourse {
  id: string
  title: string
  code: string
  topics: string[]
  enrollment_status?: string | null
}

interface MasteryProfile {
  topic: string
  mastery_score: number
  level: MasteryLevel
  total_attempts: number
  updated_at: string
}

interface StudentAttempt {
  id: string
  attempt_number: number
  score: number
  correct_count: number
  total_questions: number
  submitted_at: string
}

interface Recommendation {
  id: string
  topic: string
  recommended_level: number
  activity_title: string
  activity_description: string
  explanation: string
  status: RecommendationStatus
}

const { request } = useApi()
const { playClick, playSuccess, playError } = useUiSound()
const { pushNotification, refreshNotifications } = useNotifications()
const courses = ref<StudentCourse[]>([])
const selectedCourseId = ref('')
const masteryProfiles = ref<MasteryProfile[]>([])
const attempts = ref<StudentAttempt[]>([])
const recommendations = ref<Recommendation[]>([])
const loadingCourses = ref(true)
const loadingProgress = ref(false)
const updatingRecommendationId = ref<string | null>(null)
const pageError = ref<{ status: number; code: string; message: string } | null>(null)
const selectedCourse = computed(() => courses.value.find((item) => item.id === selectedCourseId.value))

const fetchProgress = async () => {
  if (!selectedCourseId.value) return
  loadingProgress.value = true
  pageError.value = null
  masteryProfiles.value = []
  attempts.value = []
  recommendations.value = []
  try {
    const courseId = encodeURIComponent(selectedCourseId.value)
    masteryProfiles.value = await request<MasteryProfile[]>(`/api/v1/mastery/${courseId}`)
    attempts.value = await request<StudentAttempt[]>(`/api/v1/attempts?course_id=${courseId}`)
    recommendations.value = await request<Recommendation[]>(`/api/v1/recommendations?course_id=${courseId}`)
  } catch (err) {
    pageError.value = extractApiError(err)
  } finally {
    loadingProgress.value = false
  }
}

const fetchCourses = async () => {
  loadingCourses.value = true
  pageError.value = null
  try {
    const allCourses = await request<StudentCourse[]>('/api/v1/courses')
    courses.value = allCourses.filter((item) => item.enrollment_status === 'enrolled' || item.enrollment_status === 'completed')
    if (!courses.value.some((item) => item.id === selectedCourseId.value)) {
      selectedCourseId.value = courses.value[0]?.id || ''
    }
    if (selectedCourseId.value) await fetchProgress()
  } catch (err) {
    pageError.value = extractApiError(err)
  } finally {
    loadingCourses.value = false
  }
}

const profileForTopic = (topic: string) => masteryProfiles.value.find((profile) => profile.topic === topic)

const masteryLabel = (level: MasteryLevel) => ({
  requiere_refuerzo: 'Requiere refuerzo',
  en_progreso: 'En progreso',
  dominado: 'Dominado'
}[level])

const masteryBadgeClass = (level: MasteryLevel) => ({
  requiere_refuerzo: 'bg-[#f00717]',
  en_progreso: 'bg-[#ffb547]',
  dominado: 'bg-[#01b574]'
}[level])

const masteryBarClass = (level: MasteryLevel) => ({
  requiere_refuerzo: 'bg-[#f00717]',
  en_progreso: 'bg-[#ffb547]',
  dominado: 'bg-[#01b574]'
}[level])

const recommendationStatusLabel = (status: RecommendationStatus) => ({
  pending: 'Pendiente',
  in_progress: 'En progreso',
  completed: 'Completada'
}[status])

const recommendationStatusClass = (status: RecommendationStatus) => ({
  pending: 'bg-[#ffb547]',
  in_progress: 'bg-[#007afc]',
  completed: 'bg-[#01b574]'
}[status])

const recommendationAccentClass = (status: RecommendationStatus) => ({
  pending: 'bg-[#ffb547]',
  in_progress: 'bg-[#007afc]',
  completed: 'bg-[#01b574]'
}[status])

const nextStatus = (status: RecommendationStatus): RecommendationStatus | null => {
  if (status === 'pending') return 'in_progress'
  if (status === 'in_progress') return 'completed'
  return null
}

const onCourseSelect = async () => {
  playClick()
  await fetchProgress()
}

const advanceRecommendation = async (recommendation: Recommendation) => {
  const status = nextStatus(recommendation.status)
  if (!status) return
  pageError.value = null
  updatingRecommendationId.value = recommendation.id
  try {
    const updated = await request<Recommendation>(`/api/v1/recommendations/${recommendation.id}/status`, {
      method: 'PATCH',
      body: { status }
    })
    recommendations.value = recommendations.value.map((item) => item.id === recommendation.id ? updated : item)
    playSuccess()
    pushNotification({
      tone: status === 'completed' ? 'success' : 'info',
      title: status === 'completed' ? 'Actividad completada' : 'Actividad en progreso',
      reason: `${recommendation.topic}: ${recommendation.activity_title}`,
      to: '/student/progress'
    })
    void refreshNotifications()
  } catch (err) {
    playError()
    pageError.value = extractApiError(err)
  } finally {
    updatingRecommendationId.value = null
  }
}

const formatDate = (value: string) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

onMounted(fetchCourses)
</script>
