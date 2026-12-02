<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-end justify-between am-fade-up">
      <div>
        <NuxtLink
          to="/student/courses"
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-xs font-semibold text-[#005bbd] border border-[#e6e7e9] shadow-[0_2px_6px_rgba(0,0,0,0.05)] hover:bg-[#f4f7fe]"
        >
          ← Catálogo de cursos
        </NuxtLink>
        <h1 class="mt-3 text-3xl font-extrabold text-[#333333] tracking-tight">
          {{ course?.title || 'Evaluación diagnóstica' }}
        </h1>
        <p class="text-sm font-medium text-[#003770]/80 mt-1">
          Responde las preguntas; el servidor calificará el intento y actualizará tu progreso por tema.
        </p>
      </div>
      <NuxtLink
        to="/student/progress"
        class="px-4 py-2 rounded-full bg-white text-[#333333] text-sm font-semibold border border-[#e6e7e9] shadow-[0_4px_6px_rgba(0,0,0,0.06)] hover:bg-[#f4f7fe] self-start sm:self-auto"
      >
        Ver mi progreso
      </NuxtLink>
    </div>

    <Transition name="am-pop">
      <div v-if="pageError" class="cb-card border-l-8 border-[#f00717] p-4">
        <div class="flex items-center gap-2">
          <span v-if="pageError.status" class="px-2.5 py-0.5 rounded-full bg-[#f00717] text-white font-mono text-xs font-bold">
            HTTP {{ pageError.status }}
          </span>
          <span class="font-bold text-sm text-[#333333]">{{ pageError.code }}</span>
        </div>
        <p class="mt-1.5 text-sm text-[#686869]">{{ pageError.message }}</p>
      </div>
    </Transition>

    <div v-if="loading" class="cb-card flex justify-center p-12">
      <span class="loading loading-spinner loading-lg text-[#007afc]"></span>
    </div>

    <template v-else-if="course && questions.length">
      <!-- Vista de resultados calificados -->
      <div v-if="result" class="space-y-6 am-fade-up">
        <div class="cb-card border-l-8 border-[#01b574] p-6 space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span class="am-chip-muted">Intento #{{ result.attempt_number }}</span>
              <h2 class="text-4xl font-extrabold text-[#01b574] mt-2">{{ result.score }}%</h2>
              <p class="text-sm text-[#686869] mt-0.5">
                {{ result.correct_count }} de {{ result.total_questions }} respuestas correctas
              </p>
            </div>
            <div class="flex flex-wrap gap-2.5">
              <button
                type="button"
                class="px-4 py-2 rounded-full bg-white text-[#333333] text-sm font-semibold border border-[#e6e7e9] shadow-sm hover:bg-[#f4f7fe] cursor-pointer"
                @click="startAnotherAttempt"
              >
                Intentar de nuevo
              </button>
              <NuxtLink to="/student/progress" class="am-btn-cta px-5 py-2 text-sm">
                Ver recomendaciones →
              </NuxtLink>
            </div>
          </div>

          <div v-if="result.topic_breakdown.length" class="grid gap-3 sm:grid-cols-2">
            <div v-for="topic in result.topic_breakdown" :key="topic.topic" class="rounded-[16px] bg-[#f4f7fe] p-4">
              <div class="flex justify-between gap-2 text-sm">
                <span class="font-bold text-[#333333]">{{ topic.topic }}</span>
                <span class="font-semibold text-[#005bbd]">{{ topic.correct }}/{{ topic.total }} · {{ topic.accuracy }}%</span>
              </div>
              <div class="w-full h-2.5 rounded-full bg-[#e6e7e9] mt-2.5 overflow-hidden">
                <div
                  class="h-full rounded-full bg-[#007afc] transition-all"
                  :style="{ width: `${topic.accuracy}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div class="am-table-card">
          <div class="am-table-head px-5 py-3.5">
            <h3 class="font-semibold text-sm">Revisión de respuestas</h3>
          </div>
          <div class="divide-y divide-[#e6e7e9]">
            <div
              v-for="answer in result.answers"
              :key="answer.question_id"
              class="flex items-center justify-between gap-3 px-5 py-3.5 text-sm"
            >
              <span class="font-semibold text-[#333333]">{{ questionLabel(answer.question_id) }}</span>
              <span
                class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold text-white"
                :class="answer.is_correct ? 'bg-[#01b574]' : 'bg-[#f00717]'"
              >
                {{ answer.is_correct ? 'Correcta' : 'Incorrecta' }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Formulario del examen -->
      <form v-else class="space-y-5 am-fade-up am-delay-1" @submit.prevent="submitAttempt">
        <div class="cb-card px-5 py-3 flex items-center justify-between text-sm">
          <span class="font-semibold text-[#333333]">{{ questions.length }} reactivos en total</span>
          <span class="am-chip font-semibold text-[#005bbd]">
            {{ answeredCount }} / {{ questions.length }} respondidas
          </span>
        </div>

        <section
          v-for="(question, questionIndex) in questions"
          :key="question.id"
          class="cb-card space-y-4 p-6"
        >
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-3 py-1 rounded-full text-xs font-semibold bg-[#005bbd] text-white">
              {{ question.topic }}
            </span>
            <span class="am-chip-muted">Dificultad {{ question.difficulty }}</span>
          </div>
          <h2 class="font-bold text-base text-[#333333]">{{ questionIndex + 1 }}. {{ question.statement }}</h2>
          <fieldset class="grid gap-3 sm:grid-cols-2">
            <label
              v-for="(option, optionIndex) in question.options"
              :key="optionIndex"
              class="flex cursor-pointer items-start gap-3 rounded-[16px] border-2 p-3.5 transition-colors"
              :class="answers[question.id] === optionIndex ? 'border-[#007afc] bg-[#f4f7fe]' : 'border-[#e6e7e9] bg-white hover:border-[#005bbd]/50'"
            >
              <input
                v-model="answers[question.id]"
                type="radio"
                :name="`question-${question.id}`"
                :value="optionIndex"
                class="radio radio-primary radio-sm mt-0.5"
                @change="playPop()"
              />
              <span class="text-sm font-medium text-[#333333]">{{ option }}</span>
            </label>
          </fieldset>
        </section>

        <div class="flex justify-end">
          <button
            class="am-btn-cta px-6 py-3 text-sm"
            type="submit"
            :disabled="submitting || answeredCount !== questions.length"
          >
            <span v-if="submitting" class="loading loading-spinner loading-sm"></span>
            Enviar evaluación →
          </button>
        </div>
      </form>
    </template>

    <div v-else-if="!loading && course" class="cb-card p-8 text-center">
      <h2 class="font-bold text-[#333333]">Este curso aún no tiene preguntas disponibles.</h2>
      <p class="mt-2 text-sm text-[#686869]">Cuando el docente agregue preguntas al examen podrás resolverlo aquí.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
interface StudentCourse {
  id: string
  title: string
  code: string
  enrollment_status?: string | null
}

interface ExamQuestion {
  id: string
  topic: string
  difficulty: number
  statement: string
  options: string[]
}

interface TopicBreakdown {
  topic: string
  correct: number
  total: number
  accuracy: number
}

interface GradedAnswer {
  question_id: string
  selected_index: number
  is_correct: boolean
}

interface AttemptResult {
  id: string
  attempt_number: number
  score: number
  correct_count: number
  total_questions: number
  topic_breakdown: TopicBreakdown[]
  answers: GradedAnswer[]
}

const route = useRoute()
const { request } = useApi()
const { playClick, playPop, playSuccess, playError } = useUiSound()
const { pushNotification, refreshNotifications } = useNotifications()
const courseId = String(route.params.id)

const course = ref<StudentCourse | null>(null)
const questions = ref<ExamQuestion[]>([])
const answers = reactive<Record<string, number>>({})
const result = ref<AttemptResult | null>(null)
const loading = ref(true)
const submitting = ref(false)
const pageError = ref<{ status: number; code: string; message: string } | null>(null)
const answeredCount = computed(() => Object.keys(answers).length)

const fetchExam = async () => {
  loading.value = true
  pageError.value = null
  course.value = null
  questions.value = []
  result.value = null
  for (const questionId of Object.keys(answers)) delete answers[questionId]
  try {
    const fetchedCourse = await request<StudentCourse>(`/api/v1/courses/${courseId}`)
    course.value = fetchedCourse
    if (fetchedCourse.enrollment_status !== 'enrolled') {
      pageError.value = {
        status: 403,
        code: 'NOT_ENROLLED',
        message: 'Debes inscribirte desde el catálogo antes de presentar este examen.'
      }
      return
    }

    questions.value = await request<ExamQuestion[]>(`/api/v1/courses/${courseId}/questions`)
  } catch (err) {
    pageError.value = extractApiError(err)
  } finally {
    loading.value = false
  }
}

const submitAttempt = async () => {
  pageError.value = null
  if (answeredCount.value !== questions.value.length) {
    playError()
    pageError.value = {
      status: 422,
      code: 'INCOMPLETE_ATTEMPT',
      message: 'Responde todas las preguntas antes de enviar el examen.'
    }
    return
  }

  submitting.value = true
  try {
    const graded = await request<AttemptResult>('/api/v1/attempts', {
      method: 'POST',
      body: {
        course_id: courseId,
        answers: questions.value.map((question) => ({
          question_id: question.id,
          selected_index: answers[question.id]
        }))
      }
    })
    result.value = graded
    playSuccess()
    pushNotification({
      tone: graded.score >= 60 ? 'success' : 'warning',
      title: `Examen calificado: ${graded.score}%`,
      reason: `Intento #${graded.attempt_number} en ${course.value?.title || 'tu curso'}. Revisa tus recomendaciones.`,
      to: '/student/progress'
    })
    void refreshNotifications()
  } catch (err) {
    playError()
    pageError.value = extractApiError(err)
  } finally {
    submitting.value = false
  }
}

const questionLabel = (questionId: string) => {
  const index = questions.value.findIndex((question) => question.id === questionId)
  return index < 0 ? 'Pregunta' : `Pregunta ${index + 1}`
}

const startAnotherAttempt = () => {
  playClick()
  result.value = null
  for (const questionId of Object.keys(answers)) delete answers[questionId]
}

onMounted(fetchExam)
</script>
