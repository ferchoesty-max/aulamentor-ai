<template>
  <div class="space-y-6">
    <!-- Cabecera estilo Figma -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 am-fade-up">
      <div>
        <h1 class="text-3xl font-extrabold text-[#333333] tracking-tight">
          Cursos y <span class="text-[#005bbd]">Unidades</span>
        </h1>
        <p class="text-sm font-medium text-[#003770]/80 mt-1">
          Administra tus asignaturas, unidades temáticas y acceso al banco de preguntas.
        </p>
      </div>
      <button
        type="button"
        class="px-4 py-2 rounded-full bg-white text-[#333333] text-sm font-semibold border border-[#e6e7e9] shadow-[0_4px_6px_rgba(0,0,0,0.06)] hover:bg-[#f4f7fe] transition-colors cursor-pointer disabled:opacity-50"
        :disabled="loadingList"
        @click="fetchCourses"
      >
        {{ loadingList ? 'Actualizando...' : 'Actualizar lista' }}
      </button>
    </div>

    <!-- Resumen KPI -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 am-fade-up am-delay-1">
      <div class="cb-card am-card-hover p-5 flex items-center justify-between">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-[#686869]">Total de Cursos</p>
          <p class="text-3xl font-extrabold text-[#007afc] mt-1">{{ courses.length }}</p>
          <p class="text-xs text-[#686869] mt-0.5">Publicados en catálogo</p>
        </div>
        <span class="h-11 w-11 rounded-full bg-[#007afc]/10 text-[#007afc] flex items-center justify-center font-bold text-lg">
          C
        </span>
      </div>
      <div class="cb-card am-card-hover p-5 flex items-center justify-between">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-[#686869]">Unidades Temáticas</p>
          <p class="text-3xl font-extrabold text-[#003770] mt-1">{{ totalTopics }}</p>
          <p class="text-xs text-[#686869] mt-0.5">Temas listos para evaluación</p>
        </div>
        <span class="h-11 w-11 rounded-full bg-[#003770]/10 text-[#003770] flex items-center justify-center font-bold text-lg">
          U
        </span>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start am-fade-up am-delay-2">
      <!-- Formulario de creación -->
      <div class="lg:col-span-4 cb-card p-6 space-y-4">
        <h2 class="font-bold text-lg text-[#333333]">{{ editingId ? 'Editar Curso' : 'Registrar Nuevo Curso' }}</h2>

        <Transition name="am-pop">
          <div v-if="formError" class="rounded-[16px] bg-[#f00717]/10 border border-[#f00717]/30 px-3.5 py-2.5 text-xs text-[#f00717] font-medium">
            {{ formError }}
          </div>
        </Transition>
        <Transition name="am-pop">
          <div v-if="formSuccess" class="rounded-[16px] bg-[#01b574]/15 border border-[#01b574]/30 px-3.5 py-2.5 text-xs text-[#01b574] font-semibold">
            {{ formSuccess }}
          </div>
        </Transition>

        <form class="space-y-3.5" @submit.prevent="saveCourse">
          <div class="space-y-1">
            <label for="course-title" class="block text-xs font-semibold text-[#333333]">Nombre de la materia</label>
            <input
              id="course-title"
              v-model="form.title"
              type="text"
              required
              minlength="3"
              maxlength="120"
              placeholder="Ej. Estructuras de Datos"
              class="am-input-pill w-full px-4 py-2.5 text-sm text-[#333333]"
            />
          </div>

          <div class="space-y-1">
            <label for="course-code" class="block text-xs font-semibold text-[#333333]">Clave / Código</label>
            <input
              id="course-code"
              v-model="form.code"
              type="text"
              required
              minlength="2"
              maxlength="20"
              pattern="[A-Za-z0-9._-]+"
              placeholder="EDA-101"
              :disabled="!!editingId"
              class="am-input-pill w-full px-4 py-2.5 text-sm text-[#333333] uppercase disabled:opacity-60 disabled:cursor-not-allowed"
            />
            <p v-if="editingId" class="text-[11px] text-[#686869]">La clave no se puede modificar.</p>
          </div>

          <div class="space-y-1">
            <label for="course-desc" class="block text-xs font-semibold text-[#333333]">Descripción</label>
            <textarea
              id="course-desc"
              v-model="form.description"
              maxlength="1000"
              rows="2"
              placeholder="Objetivo general del curso..."
              class="am-input-pill w-full px-4 py-2.5 text-sm text-[#333333]"
            ></textarea>
          </div>

          <div class="space-y-1.5">
            <label for="topic-input" class="block text-xs font-semibold text-[#333333]">Temas / Unidades</label>
            <div class="flex items-center gap-2">
              <input
                id="topic-input"
                v-model="topicInput"
                type="text"
                placeholder="Ej. Árboles Binarios"
                class="am-input-pill flex-1 px-4 py-2 text-sm text-[#333333]"
                @keydown.enter.prevent="addTopic"
              />
              <button type="button" class="am-btn-dark px-3.5 py-2 text-xs shrink-0" @click="addTopic">
                + Añadir
              </button>
            </div>
            <TransitionGroup v-if="form.topics.length" name="am-list" tag="div" class="flex flex-wrap gap-1.5 pt-1">
              <span v-for="(t, idx) in form.topics" :key="t" class="am-chip gap-1.5 bg-[#007afc]/10 text-[#005bbd] font-semibold">
                {{ t }}
                <button
                  type="button"
                  aria-label="Quitar tema"
                  class="text-xs font-bold hover:text-[#f00717] cursor-pointer"
                  @click="removeTopic(idx)"
                >
                  ✕
                </button>
              </span>
            </TransitionGroup>
          </div>

          <button type="submit" class="am-btn-cta w-full py-2.5 px-5 text-sm mt-2" :disabled="submitting">
            <span v-if="submitting" class="loading loading-spinner loading-xs"></span>
            {{ editingId ? 'Guardar Cambios' : 'Guardar Curso' }}
          </button>
          <button
            v-if="editingId"
            type="button"
            class="w-full px-4 py-2 rounded-full bg-white text-[#333333] text-sm font-semibold border border-[#e6e7e9] hover:bg-[#f4f7fe] transition-colors cursor-pointer"
            @click="cancelEdit"
          >
            Cancelar edición
          </button>
        </form>
      </div>

      <!-- Buscador + Tabla Figma de cursos -->
      <div class="lg:col-span-8 space-y-4">
        <div class="am-search-bar flex items-center gap-2 pl-4 pr-1.5 py-1.5">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5 text-[#686869] shrink-0" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
          </svg>
          <input
            v-model="searchQuery"
            type="search"
            aria-label="Filtrar cursos"
            placeholder="Filtrar por código, nombre o tema..."
            class="flex-1 bg-transparent text-sm text-[#333333] placeholder:text-[#686869]/70 focus:outline-none py-1.5"
          />
          <span class="am-chip-muted hidden sm:inline-flex">
            {{ filteredCourses.length }} cursos
          </span>
        </div>

        <div v-if="loadingList" class="cb-card p-12 flex justify-center">
          <span class="loading loading-spinner loading-lg text-[#007afc]"></span>
        </div>

        <div v-else-if="filteredCourses.length === 0" class="cb-card p-8 text-center text-sm text-[#686869]">
          {{ courses.length === 0 ? 'No hay cursos registrados todavía. Crea el primero usando el formulario lateral.' : 'No se encontraron cursos con ese filtro.' }}
        </div>

        <div v-else class="am-table-card">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="am-table-head text-sm font-semibold">
                  <th class="py-3.5 px-5">Código</th>
                  <th class="py-3.5 px-4">Curso</th>
                  <th class="py-3.5 px-4">Temas</th>
                  <th class="py-3.5 px-4">Estado</th>
                  <th class="py-3.5 px-5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#e6e7e9] text-sm">
                <tr v-for="course in filteredCourses" :key="course.id" class="hover:bg-[#f4f7fe]/70 transition-colors">
                  <td class="py-3.5 px-5 align-top whitespace-nowrap">
                    <span class="am-chip font-mono font-semibold">{{ course.code }}</span>
                  </td>
                  <td class="py-3.5 px-4 align-top min-w-[180px]">
                    <p class="font-bold text-[#333333]">{{ course.title }}</p>
                    <p v-if="course.description" class="text-xs text-[#686869] line-clamp-2 mt-0.5">{{ course.description }}</p>
                  </td>
                  <td class="py-3.5 px-4 align-top">
                    <div class="flex flex-wrap gap-1.5">
                      <span v-for="topic in course.topics" :key="topic" class="am-chip-muted">
                        {{ topic }}
                      </span>
                    </div>
                  </td>
                  <td class="py-3.5 px-4 align-top whitespace-nowrap">
                    <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#01b574] text-white">
                      {{ course.status || 'active' }}
                    </span>
                  </td>
                  <td class="py-3.5 px-5 align-top text-right whitespace-nowrap">
                    <button
                      type="button"
                      class="px-3.5 py-1.5 mr-2 rounded-full bg-white text-[#333333] text-xs font-semibold border border-[#e6e7e9] hover:bg-[#f4f7fe] transition-colors cursor-pointer"
                      @click="startEdit(course)"
                    >
                      Editar
                    </button>
                    <NuxtLink
                      :to="`/teacher/questions?courseId=${course.id}`"
                      class="am-btn-cta px-3.5 py-1.5 text-xs"
                    >
                      Preguntas →
                    </NuxtLink>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Course {
  id: string
  title: string
  code: string
  description: string
  topics: string[]
  status?: string
}

const { request } = useApi()
const { playClick, playPop, playSuccess, playError } = useUiSound()
const { pushNotification, refreshNotifications } = useNotifications()

const courses = ref<Course[]>([])
const loadingList = ref(false)
const submitting = ref(false)
const formError = ref('')
const formSuccess = ref('')
const topicInput = ref('')
const searchQuery = ref('')
const editingId = ref<string | null>(null)

const form = reactive({
  title: '',
  code: '',
  description: '',
  topics: [] as string[]
})

const totalTopics = computed(() => courses.value.reduce((acc, c) => acc + (c.topics?.length || 0), 0))

const filteredCourses = computed(() => {
  const q = searchQuery.value.trim().toLocaleLowerCase()
  if (!q) return courses.value
  return courses.value.filter((c) =>
    c.title.toLocaleLowerCase().includes(q) ||
    c.code.toLocaleLowerCase().includes(q) ||
    c.topics?.some((t) => t.toLocaleLowerCase().includes(q))
  )
})

const addTopic = () => {
  const clean = topicInput.value.trim()
  if (clean.length >= 2 && !form.topics.some((topic) => topic.toLocaleLowerCase() === clean.toLocaleLowerCase())) {
    form.topics.push(clean)
    playPop()
  }
  topicInput.value = ''
}

const removeTopic = (idx: number) => {
  playClick()
  form.topics.splice(idx, 1)
}

const fetchCourses = async () => {
  playClick()
  loadingList.value = true
  try {
    courses.value = await request<Course[]>('/api/v1/courses')
  } catch (err) {
    playError()
    formError.value = extractApiError(err).message
  } finally {
    loadingList.value = false
  }
}

const resetForm = () => {
  editingId.value = null
  form.title = ''
  form.code = ''
  form.description = ''
  form.topics = []
  topicInput.value = ''
}

const startEdit = (course: Course) => {
  playClick()
  formError.value = ''
  formSuccess.value = ''
  editingId.value = course.id
  form.title = course.title
  form.code = course.code
  form.description = course.description || ''
  form.topics = [...(course.topics || [])]
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const cancelEdit = () => {
  playClick()
  formError.value = ''
  formSuccess.value = ''
  resetForm()
}

const saveCourse = async () => {
  formError.value = ''
  formSuccess.value = ''
  if (form.topics.length === 0) {
    playError()
    formError.value = 'Agrega al menos un tema o unidad antes de guardar.'
    return
  }

  const isEditing = !!editingId.value
  submitting.value = true
  try {
    const saved = isEditing
      ? await request<Course>(`/api/v1/courses/${editingId.value}`, {
          method: 'PATCH',
          body: {
            title: form.title.trim(),
            description: form.description.trim(),
            topics: form.topics
          }
        })
      : await request<Course>('/api/v1/courses', {
          method: 'POST',
          body: {
            title: form.title.trim(),
            code: form.code.trim().toUpperCase(),
            description: form.description.trim(),
            topics: form.topics
          }
        })
    playSuccess()
    formSuccess.value = isEditing ? 'Curso actualizado correctamente.' : 'Curso guardado correctamente.'
    pushNotification({
      tone: 'success',
      title: isEditing ? 'Curso actualizado' : 'Curso registrado',
      reason: isEditing
        ? `${saved.code} · ${saved.title} se actualizó correctamente.`
        : `${saved.code} · ${saved.title} listo para recibir preguntas.`,
      to: `/teacher/questions?courseId=${saved.id}`
    })
    resetForm()
    await fetchCourses()
    void refreshNotifications()
  } catch (err) {
    playError()
    formError.value = extractApiError(err).message
  } finally {
    submitting.value = false
  }
}

onMounted(fetchCourses)
</script>
