<template>
  <div class="space-y-6">
    <!-- Hero estilo Figma: Que curso te gustaria aprender? -->
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 am-fade-up">
      <div class="max-w-2xl">
        <h1 class="text-3xl md:text-4xl font-extrabold text-[#333333] tracking-tight">
          ¿Qué curso te gustaría <span class="text-[#e30613]">aprender</span>?
        </h1>
        <p class="text-sm md:text-base font-medium text-[#003770]/85 mt-1.5">
          Explora las asignaturas activas, inscríbete y presenta tus evaluaciones diagnósticas.
        </p>
      </div>
      <button
        type="button"
        class="px-4 py-2 rounded-full bg-white text-[#333333] text-sm font-semibold border border-[#e6e7e9] shadow-[0_4px_6px_rgba(0,0,0,0.06)] hover:bg-[#f4f7fe] transition-colors cursor-pointer self-start md:self-auto disabled:opacity-50"
        :disabled="loading"
        @click="fetchCourses"
      >
        {{ loading ? 'Actualizando...' : 'Actualizar catálogo' }}
      </button>
    </div>

    <!-- Barra de búsqueda + chips de filtro estilo Figma -->
    <div class="space-y-3 am-fade-up am-delay-1">
      <div class="am-search-bar flex items-center gap-2 pl-4 pr-1.5 py-1.5">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5 text-[#686869] shrink-0" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
        </svg>
        <input
          v-model="searchQuery"
          type="search"
          aria-label="Buscar cursos"
          placeholder="Ej. EDA-101, Estructuras de Datos, Árboles..."
          class="flex-1 bg-transparent text-sm md:text-base text-[#333333] placeholder:text-[#686869]/65 focus:outline-none py-1.5"
        />
        <span class="am-btn-cta px-4 py-2 text-xs md:text-sm pointer-events-none select-none">
          Buscar curso →
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="tab in filterTabs"
          :key="tab.value"
          type="button"
          class="px-4 py-1.5 rounded-full text-xs font-semibold transition-all active:scale-[0.97] cursor-pointer shadow-[0_2px_6px_rgba(0,0,0,0.06)]"
          :class="statusFilter === tab.value ? 'bg-[#003770] text-white' : 'bg-white text-[#333333] hover:bg-[#e6e7e9]'"
          @click="setFilter(tab.value)"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <!-- Falla controlada / alerta -->
    <Transition name="am-pop">
      <div v-if="controlledError" class="cb-card border-l-8 border-[#ffb547] p-4 flex items-start justify-between gap-4">
        <div class="flex-1">
          <div class="flex items-center gap-2">
            <span class="px-2.5 py-0.5 rounded-full bg-[#f00717] text-white font-mono text-xs font-bold">
              HTTP {{ controlledError.status }}
            </span>
            <span class="font-bold text-sm text-[#333333]">{{ controlledError.code }}</span>
          </div>
          <p class="text-xs text-[#686869] mt-1">{{ controlledError.message }}</p>
        </div>
        <button type="button" class="text-xs font-semibold text-[#686869] hover:text-[#333333] cursor-pointer" @click="controlledError = null">
          Cerrar
        </button>
      </div>
    </Transition>

    <div v-if="loading" class="cb-card p-12 flex justify-center">
      <span class="loading loading-spinner loading-lg text-[#007afc]"></span>
    </div>

    <div v-else-if="filteredCourses.length === 0" class="cb-card p-8 text-center text-sm text-[#686869]">
      {{ courses.length === 0 ? 'No hay cursos activos disponibles en este momento.' : 'Ningún curso coincide con tu búsqueda o filtro.' }}
    </div>

    <!-- Tabla principal estilo Figma (header azul #005BBD + pills) -->
    <div v-else class="am-table-card am-fade-up am-delay-2">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="am-table-head text-sm font-semibold">
              <th class="py-3.5 px-5">Código</th>
              <th class="py-3.5 px-4">Asignatura</th>
              <th class="py-3.5 px-4">Temario</th>
              <th class="py-3.5 px-4">Estado</th>
              <th class="py-3.5 px-5 text-right">Acción</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#e6e7e9] text-sm">
            <tr v-for="course in filteredCourses" :key="course.id" class="hover:bg-[#f4f7fe]/70 transition-colors">
              <td class="py-4 px-5 align-top whitespace-nowrap">
                <span class="am-chip font-mono font-semibold">{{ course.code }}</span>
              </td>
              <td class="py-4 px-4 align-top min-w-[210px]">
                <h2 class="font-bold text-[#333333]">{{ course.title }}</h2>
                <p class="text-xs text-[#686869] line-clamp-2 mt-0.5">{{ course.description }}</p>
              </td>
              <td class="py-4 px-4 align-top">
                <div class="flex flex-wrap gap-1.5">
                  <span v-for="topic in course.topics" :key="topic" class="am-chip-muted">
                    {{ topic }}
                  </span>
                </div>
              </td>
              <td class="py-4 px-4 align-top whitespace-nowrap">
                <span
                  class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold text-white"
                  :class="enrollmentPillClass(course.enrollment_status)"
                >
                  {{ enrollmentLabel(course.enrollment_status) }}
                </span>
              </td>
              <td class="py-4 px-5 align-top text-right whitespace-nowrap">
                <button
                  v-if="!course.enrollment_status"
                  type="button"
                  class="am-btn-dark px-4 py-1.5 text-xs"
                  :disabled="actionCourseId === course.id"
                  @click="enrollInCourse(course)"
                >
                  <span v-if="actionCourseId === course.id" class="loading loading-spinner loading-xs"></span>
                  + Inscribirme
                </button>
                <NuxtLink
                  v-else
                  :to="`/student/courses/${course.id}/exam`"
                  class="am-btn-cta px-4 py-1.5 text-xs"
                >
                  Presentar examen
                </NuxtLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface StudentCourse {
  id: string
  title: string
  code: string
  description: string
  topics: string[]
  enrollment_status?: string | null
}

type StatusFilter = 'all' | 'enrolled' | 'available'

const { request } = useApi()
const { playClick, playSuccess, playError } = useUiSound()
const { pushNotification, refreshNotifications } = useNotifications()

const courses = ref<StudentCourse[]>([])
const loading = ref(false)
const actionCourseId = ref<string | null>(null)
const controlledError = ref<{ status: number; code: string; message: string } | null>(null)
const searchQuery = ref('')
const statusFilter = ref<StatusFilter>('all')

const filterTabs: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'Todos los cursos' },
  { value: 'enrolled', label: 'Mis inscritos' },
  { value: 'available', label: 'Disponibles' }
]

const filteredCourses = computed(() => {
  const q = searchQuery.value.trim().toLocaleLowerCase()
  return courses.value.filter((course) => {
    const matchesStatus =
      statusFilter.value === 'all' ||
      (statusFilter.value === 'enrolled' && Boolean(course.enrollment_status)) ||
      (statusFilter.value === 'available' && !course.enrollment_status)
    if (!matchesStatus) return false
    if (!q) return true
    return (
      course.title.toLocaleLowerCase().includes(q) ||
      course.code.toLocaleLowerCase().includes(q) ||
      course.topics?.some((t) => t.toLocaleLowerCase().includes(q))
    )
  })
})

const enrollmentLabel = (status?: string | null) => {
  if (status === 'enrolled') return 'Inscrito'
  if (status === 'completed') return 'Completado'
  return 'No inscrito'
}

const enrollmentPillClass = (status?: string | null) => {
  if (status === 'enrolled') return 'bg-[#01b574]'
  if (status === 'completed') return 'bg-[#007afc]'
  return 'bg-[#ffb547]'
}

const setFilter = (value: StatusFilter) => {
  playClick()
  statusFilter.value = value
}

const fetchCourses = async () => {
  playClick()
  controlledError.value = null
  loading.value = true
  try {
    courses.value = await request<StudentCourse[]>('/api/v1/courses')
  } catch (err) {
    playError()
    controlledError.value = extractApiError(err)
  } finally {
    loading.value = false
  }
}

const enrollInCourse = async (course: StudentCourse) => {
  controlledError.value = null
  actionCourseId.value = course.id

  try {
    await request(`/api/v1/enrollments`, {
      method: 'POST',
      body: { course_id: course.id }
    })
    playSuccess()
    pushNotification({
      tone: 'success',
      title: 'Inscripción completada',
      reason: `Ya puedes presentar el diagnóstico de ${course.code} · ${course.title}.`,
      to: `/student/courses/${course.id}/exam`
    })
    await fetchCourses()
    void refreshNotifications()
  } catch (err) {
    playError()
    controlledError.value = extractApiError(err)
  } finally {
    actionCourseId.value = null
  }
}

onMounted(fetchCourses)
</script>
