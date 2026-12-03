<template>
  <div class="space-y-6">
    <!-- Cabecera y selector de curso -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 am-fade-up">
      <div>
        <h1 class="text-3xl font-extrabold text-[#333333] tracking-tight">
          Banco de <span class="text-[#005bbd]">Preguntas</span>
        </h1>
        <p class="text-sm font-medium text-[#003770]/80 mt-1">
          Registra reactivos de opción múltiple y actividades de refuerzo por unidad.
        </p>
      </div>

      <div class="w-full sm:w-80">
        <label for="course-select" class="sr-only">Seleccionar curso</label>
        <select
          id="course-select"
          v-model="selectedCourseId"
          class="am-input-pill w-full px-4 py-2.5 text-sm font-medium text-[#333333] bg-white"
          @change="onCourseChange"
        >
          <option disabled value="">Selecciona un curso...</option>
          <option v-for="c in courses" :key="c.id" :value="c.id">
            {{ c.code }} - {{ c.title }}
          </option>
        </select>
      </div>
    </div>

    <div v-if="!selectedCourseId" class="cb-card p-8 text-center text-sm text-[#686869]">
      Selecciona un curso en el menú superior para consultar o agregar preguntas.
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start am-fade-up am-delay-1">
      <!-- Formulario de nueva pregunta -->
      <div class="lg:col-span-5 cb-card p-6 space-y-4">
        <h2 class="font-bold text-lg text-[#333333]">{{ editingId ? 'Editar Pregunta' : 'Nueva Pregunta' }}</h2>
        <p v-if="editingId" class="text-[11px] text-[#686869]">
          Los intentos ya calificados conservan su resultado, el cambio aplica a los nuevos exámenes.
        </p>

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

        <form class="space-y-3.5" @submit.prevent="saveQuestion">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1">
              <label for="q-topic" class="block text-xs font-semibold text-[#333333]">Tema / Unidad</label>
              <select
                v-if="selectedCourse?.topics?.length"
                id="q-topic"
                v-model="form.topic"
                required
                class="am-input-pill w-full px-3.5 py-2 text-sm text-[#333333] bg-white"
              >
                <option v-for="t in selectedCourse.topics" :key="t" :value="t">{{ t }}</option>
              </select>
              <input
                v-else
                id="q-topic"
                v-model="form.topic"
                type="text"
                required
                placeholder="Tema 1"
                class="am-input-pill w-full px-3.5 py-2 text-sm text-[#333333]"
              />
            </div>

            <div class="space-y-1">
              <label for="q-difficulty" class="block text-xs font-semibold text-[#333333]">Dificultad</label>
              <select
                id="q-difficulty"
                v-model.number="form.difficulty"
                class="am-input-pill w-full px-3.5 py-2 text-sm text-[#333333] bg-white"
              >
                <option :value="1">1 - Básica</option>
                <option :value="2">2 - Intermedia</option>
                <option :value="3">3 - Avanzada</option>
              </select>
            </div>
          </div>

          <div class="space-y-1">
            <label for="q-statement" class="block text-xs font-semibold text-[#333333]">Enunciado (mín. 5 caracteres)</label>
            <textarea
              id="q-statement"
              v-model="form.statement"
              required
              minlength="5"
              rows="2"
              placeholder="Escribe la pregunta del examen..."
              class="am-input-pill w-full px-4 py-2.5 text-sm text-[#333333]"
            ></textarea>
          </div>

          <div class="space-y-2">
            <p class="text-xs font-semibold text-[#333333]">Opciones (marca el círculo de la correcta)</p>
            <div v-for="(opt, idx) in form.options" :key="idx" class="flex items-center gap-2.5">
              <input
                v-model.number="form.correct_index"
                type="radio"
                name="correct_option"
                :value="idx"
                :aria-label="`Marcar opción ${String.fromCharCode(65 + idx)} como correcta`"
                class="radio radio-primary radio-sm"
              />
              <input
                v-model="form.options[idx]"
                type="text"
                required
                :placeholder="`Opción ${String.fromCharCode(65 + idx)}`"
                class="am-input-pill flex-1 px-3.5 py-2 text-xs text-[#333333]"
              />
            </div>
          </div>

          <div class="pt-2 border-t border-[#e6e7e9] space-y-2">
            <p class="text-[11px] font-bold uppercase tracking-wider text-[#686869]">
              Actividad de refuerzo (opcional)
            </p>
            <input
              v-model="form.reinforcement_title"
              type="text"
              placeholder="Título de la actividad sugerida"
              class="am-input-pill w-full px-3.5 py-2 text-xs text-[#333333]"
            />
            <textarea
              v-model="form.reinforcement_description"
              rows="2"
              placeholder="Breve guía o ejercicio práctico..."
              class="am-input-pill w-full px-3.5 py-2 text-xs text-[#333333]"
            ></textarea>
          </div>

          <button type="submit" class="am-btn-cta w-full py-2.5 px-5 text-sm" :disabled="submitting">
            <span v-if="submitting" class="loading loading-spinner loading-xs"></span>
            {{ editingId ? 'Guardar Cambios' : 'Guardar Pregunta' }}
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

      <!-- Listado de preguntas registradas -->
      <div class="lg:col-span-7 space-y-4">
        <div class="am-table-head rounded-[20px] px-5 py-3 flex items-center justify-between shadow-sm">
          <span class="font-semibold text-sm">Reactivos registrados</span>
          <span class="px-3 py-0.5 rounded-full bg-white/20 text-xs font-bold text-white">
            {{ questions.length }} preguntas
          </span>
        </div>

        <div v-if="loadingQuestions" class="cb-card p-12 flex justify-center">
          <span class="loading loading-spinner loading-lg text-[#007afc]"></span>
        </div>

        <div v-else-if="questions.length === 0" class="cb-card p-8 text-center text-sm text-[#686869]">
          Este curso aún no tiene preguntas registradas.
        </div>

        <div v-else class="space-y-3">
          <article v-for="(q, index) in questions" :key="q.id || index" class="cb-card am-card-hover p-5 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="px-3 py-1 rounded-full text-xs font-semibold bg-[#007afc] text-white">
                {{ q.topic }}
              </span>
              <div class="flex items-center gap-2">
                <span class="am-chip-muted">
                  Nivel {{ q.difficulty }} · {{ difficultyLabel(q.difficulty) }}
                </span>
                <button
                  type="button"
                  class="px-3 py-1 rounded-full bg-white text-[#333333] text-xs font-semibold border border-[#e6e7e9] hover:bg-[#f4f7fe] transition-colors cursor-pointer"
                  @click="startEdit(q)"
                >
                  Editar
                </button>
              </div>
            </div>

            <h3 class="font-bold text-sm text-[#333333]">{{ q.statement }}</h3>

            <ul class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <li
                v-for="(option, oIdx) in q.options"
                :key="oIdx"
                class="px-3.5 py-2 rounded-[14px] border"
                :class="oIdx === q.correct_index ? 'bg-[#01b574]/12 border-[#01b574] text-[#003770] font-semibold' : 'border-[#e6e7e9] bg-[#f4f7fe] text-[#333333]'"
              >
                {{ String.fromCharCode(65 + oIdx) }}. {{ option }}
              </li>
            </ul>

            <div v-if="q.reinforcement_activity?.title" class="flex items-start gap-2.5 rounded-[14px] bg-[#f4f7fe] p-3 text-xs border-l-4 border-[#005bbd]">
              <div>
                <span class="font-bold text-[#003770]">Actividad de refuerzo:</span>
                <span class="text-[#333333] ml-1">{{ q.reinforcement_activity.title }}</span>
              </div>
            </div>
          </article>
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
  topics: string[]
}

type Difficulty = 1 | 2 | 3

interface Question {
  id?: string
  topic: string
  difficulty: Difficulty
  statement: string
  options: string[]
  correct_index?: number
  reinforcement_activity?: {
    title: string
    description: string
  }
}

const route = useRoute()
const { request } = useApi()
const { playClick, playSuccess, playError } = useUiSound()
const { pushNotification } = useNotifications()

const courses = ref<Course[]>([])
const questions = ref<Question[]>([])
const selectedCourseId = ref<string>((route.query.courseId as string) || '')
const loadingQuestions = ref(false)
const submitting = ref(false)
const formError = ref('')
const formSuccess = ref('')
const editingId = ref<string | null>(null)

const form = reactive({
  topic: '',
  difficulty: 1 as Difficulty,
  statement: '',
  options: ['', '', '', ''],
  correct_index: 0,
  reinforcement_title: '',
  reinforcement_description: ''
})

const selectedCourse = computed(() => courses.value.find((c) => c.id === selectedCourseId.value))
const difficultyLabel = (d: number) => (d === 1 ? 'Básica' : d === 2 ? 'Intermedia' : 'Avanzada')

const fetchCourses = async () => {
  formError.value = ''
  try {
    courses.value = await request<Course[]>('/api/v1/courses')
    if (!selectedCourseId.value && courses.value.length > 0) {
      const firstCourse = courses.value[0]
      if (firstCourse) selectedCourseId.value = firstCourse.id
    }
    const firstTopic = selectedCourse.value?.topics[0]
    if (firstTopic) form.topic = firstTopic
    if (selectedCourseId.value) {
      await fetchQuestions()
    }
  } catch (err) {
    formError.value = extractApiError(err).message
  }
}

const fetchQuestions = async () => {
  if (!selectedCourseId.value) return
  loadingQuestions.value = true
  try {
    questions.value = await request<Question[]>(`/api/v1/courses/${selectedCourseId.value}/questions`)
  } catch (err) {
    formError.value = extractApiError(err).message
  } finally {
    loadingQuestions.value = false
  }
}

const onCourseChange = async () => {
  playClick()
  formError.value = ''
  formSuccess.value = ''
  cancelEdit()
  const firstTopic = selectedCourse.value?.topics[0]
  if (firstTopic) form.topic = firstTopic
  await fetchQuestions()
}

const resetForm = () => {
  editingId.value = null
  form.statement = ''
  form.options = ['', '', '', '']
  form.correct_index = 0
  form.reinforcement_title = ''
  form.reinforcement_description = ''
}

const startEdit = (q: Question) => {
  if (!q.id) return
  playClick()
  formError.value = ''
  formSuccess.value = ''
  editingId.value = q.id
  form.topic = q.topic
  form.difficulty = q.difficulty
  form.statement = q.statement
  form.options = [...q.options]
  form.correct_index = q.correct_index ?? 0
  form.reinforcement_title = q.reinforcement_activity?.title || ''
  form.reinforcement_description = q.reinforcement_activity?.description || ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const cancelEdit = () => {
  formError.value = ''
  formSuccess.value = ''
  resetForm()
}

const saveQuestion = async () => {
  formError.value = ''
  formSuccess.value = ''

  const cleanOptions = form.options.map((option) => option.trim().replace(/\s+/g, ' '))
  if (cleanOptions.some((option) => option.length === 0) ||
      new Set(cleanOptions.map((option) => option.toLocaleLowerCase())).size !== 4) {
    playError()
    formError.value = 'Las 4 opciones deben ser distintas entre sí.'
    return
  }

  const payload: {
    topic: string
    difficulty: Difficulty
    statement: string
    options: string[]
    correct_index: number
    reinforcement_activity?: { title: string; description: string } | null
  } = {
    topic: form.topic.trim(),
    difficulty: form.difficulty,
    statement: form.statement.trim(),
    options: cleanOptions,
    correct_index: Number(form.correct_index)
  }

  const reinforcementTitle = form.reinforcement_title.trim()
  const reinforcementDescription = form.reinforcement_description.trim()
  if (reinforcementTitle || reinforcementDescription) {
    if (!reinforcementTitle || !reinforcementDescription) {
      playError()
      formError.value = 'Completa el título y la descripción de la actividad de refuerzo, o deja ambos vacíos.'
      return
    }
    payload.reinforcement_activity = {
      title: reinforcementTitle,
      description: reinforcementDescription
    }
  } else if (editingId.value) {
    payload.reinforcement_activity = null
  }

  const isEditing = !!editingId.value
  submitting.value = true
  try {
    // Al editar se usa PATCH sobre la pregunta; al crear, POST.
    await request<Question>(
      isEditing
        ? `/api/v1/courses/${selectedCourseId.value}/questions/${editingId.value}`
        : `/api/v1/courses/${selectedCourseId.value}/questions`,
      {
        method: isEditing ? 'PATCH' : 'POST',
        body: payload
      }
    )
    playSuccess()
    formSuccess.value = isEditing ? 'Pregunta actualizada correctamente.' : 'Pregunta guardada correctamente.'
    pushNotification({
      tone: 'success',
      title: isEditing ? 'Reactivo actualizado' : 'Reactivo agregado',
      reason: isEditing
        ? `Se actualizó una pregunta de "${payload.topic}" (Nivel ${payload.difficulty}).`
        : `Nueva pregunta en "${payload.topic}" (Nivel ${payload.difficulty}).`,
      to: `/teacher/questions?courseId=${selectedCourseId.value}`
    })
    resetForm()
    await fetchQuestions()
  } catch (err) {
    playError()
    formError.value = extractApiError(err).message
  } finally {
    submitting.value = false
  }
}

onMounted(fetchCourses)
</script>