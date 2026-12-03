<template>
  <div v-if="!authStore.isAuthenticated" class="min-h-screen bg-[#f4f7fe] text-[#333333]">
    <slot />
  </div>

  <div v-else class="drawer lg:drawer-open min-h-screen bg-[#f4f7fe] text-[#333333]">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#007afc] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
    >
      Ir al contenido principal
    </a>

    <input id="app-drawer" type="checkbox" class="drawer-toggle" />

    <div class="drawer-content flex flex-col min-w-0">
      <!-- Mobile Header -->
      <header class="navbar bg-[#003770] text-white lg:hidden px-4 shadow-sm justify-between">
        <div class="flex items-center gap-1">
          <label for="app-drawer" aria-label="Abrir menú de navegación" class="btn btn-square btn-ghost text-white">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="w-6 h-6 stroke-current">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </label>
          <div class="flex items-center gap-2 px-1">
            <svg width="18" height="22" viewBox="0 0 24 32" fill="none" aria-hidden="true">
              <rect x="0" y="2" width="6" height="28" rx="1.5" fill="#E30613" />
              <rect x="8.5" y="0" width="6" height="30" rx="1.5" fill="#E30613" />
              <rect x="17" y="4" width="6" height="26" rx="1.5" fill="#E30613" />
            </svg>
            <span class="font-bold text-base tracking-tight text-white">AulaMentor AI</span>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            :aria-label="soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'"
            class="h-9 w-9 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 transition-colors cursor-pointer"
            @click="toggleSound"
          >
            <svg v-if="soundEnabled" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-4 h-4" aria-hidden="true">
              <path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 0 0 1.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06ZM18.584 5.106a.75.75 0 0 1 1.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 0 1-1.06-1.06 8.25 8.25 0 0 0 0-11.668.75.75 0 0 1 0-1.06Z" />
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-4 h-4 opacity-70" aria-hidden="true">
              <path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 0 0 1.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06ZM17.78 9.22a.75.75 0 1 0-1.06 1.06L18.44 12l-1.72 1.72a.75.75 0 1 0 1.06 1.06l1.72-1.72 1.72 1.72a.75.75 0 1 0 1.06-1.06L20.56 12l1.72-1.72a.75.75 0 1 0-1.06-1.06l-1.72 1.72-1.72-1.72Z" />
            </svg>
          </button>

          <button
            type="button"
            aria-label="Abrir notificaciones"
            class="relative h-9 w-9 rounded-full bg-white text-[#007afc] flex items-center justify-center shadow-sm cursor-pointer"
            @click.stop="toggleDropdown"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5" :class="{ 'am-bell-ring': bellRinging }" aria-hidden="true">
              <path fill-rule="evenodd" d="M5.25 9a6.75 6.75 0 0 1 13.5 0v.75c0 2.123.8 4.057 2.118 5.52a.75.75 0 0 1-.297 1.206c-1.544.57-3.16.99-4.831 1.243a3.75 3.75 0 1 1-7.48 0 24.585 24.585 0 0 1-4.831-1.244.75.75 0 0 1-.298-1.205A8.217 8.217 0 0 0 5.25 9.75V9Zm4.502 8.9a2.25 2.25 0 1 0 4.496 0 25.057 25.057 0 0 1-4.496 0Z" clip-rule="evenodd" />
            </svg>
            <span
              v-if="unreadCount > 0"
              class="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#f00717] text-white text-[10px] font-bold flex items-center justify-center"
            >
              {{ unreadCount > 9 ? '9+' : unreadCount }}
            </span>
          </button>
        </div>
      </header>

      <!-- Desktop Top Utility Bar + Notification Popover Anchor -->
      <div class="relative z-30 flex items-center justify-end gap-3 px-4 md:px-8 pt-3 lg:pt-6 pb-1 max-w-7xl w-full mx-auto">
        <div ref="notifContainerRef" class="relative flex items-center gap-2.5">
          <span class="hidden lg:inline-flex am-chip text-xs font-semibold text-[#003770]">
            {{ roleLabel }}
          </span>

          <button
            type="button"
            :aria-label="soundEnabled ? 'Silenciar efectos de sonido' : 'Activar efectos de sonido'"
            :title="soundEnabled ? 'Sonidos activados' : 'Sonidos silenciados'"
            class="hidden lg:inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#003770] shadow-[0_4px_8px_rgba(0,0,0,0.06)] hover:bg-[#e6e7e9]/60 transition-all active:scale-95 cursor-pointer"
            @click="toggleSound"
          >
            <svg v-if="soundEnabled" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="h-5 w-5" aria-hidden="true">
              <path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 0 0 1.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06ZM18.584 5.106a.75.75 0 0 1 1.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 0 1-1.06-1.06 8.25 8.25 0 0 0 0-11.668.75.75 0 0 1 0-1.06Z" />
              <path d="M15.932 7.757a.75.75 0 0 1 1.061 0 6 6 0 0 1 0 8.486.75.75 0 0 1-1.06-1.061 4.5 4.5 0 0 0 0-6.364.75.75 0 0 1 0-1.06Z" />
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="h-5 w-5 text-[#686869]" aria-hidden="true">
              <path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 0 0 1.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06ZM17.78 9.22a.75.75 0 1 0-1.06 1.06L18.44 12l-1.72 1.72a.75.75 0 1 0 1.06 1.06l1.72-1.72 1.72 1.72a.75.75 0 1 0 1.06-1.06L20.56 12l1.72-1.72a.75.75 0 1 0-1.06-1.06l-1.72 1.72-1.72-1.72Z" />
            </svg>
          </button>

          <button
            type="button"
            aria-label="Centro de notificaciones"
            :aria-expanded="notifOpen"
            class="hidden lg:inline-flex relative h-10 w-10 items-center justify-center rounded-full bg-white text-[#007afc] shadow-[0_4px_8px_rgba(0,0,0,0.06)] hover:bg-[#f4f7fe] transition-all active:scale-95 cursor-pointer"
            @click.stop="toggleDropdown"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="h-5 w-5" :class="{ 'am-bell-ring': bellRinging }" aria-hidden="true">
              <path d="M5.85 3.5a.75.75 0 0 0-1.117-1 9.719 9.719 0 0 0-2.348 4.876.75.75 0 0 0 1.479.248A8.219 8.219 0 0 1 5.85 3.5ZM19.267 2.5a.75.75 0 1 0-1.118 1 8.22 8.22 0 0 1 1.987 4.124.75.75 0 0 0 1.48-.248A9.72 9.72 0 0 0 19.266 2.5Z" />
              <path fill-rule="evenodd" d="M12 2.25A6.75 6.75 0 0 0 5.25 9v.75a8.217 8.217 0 0 1-2.119 5.52.75.75 0 0 0 .298 1.206c1.544.57 3.16.99 4.831 1.243a3.75 3.75 0 1 0 7.48 0 24.583 24.583 0 0 0 4.83-1.244.75.75 0 0 0 .298-1.205 8.217 8.217 0 0 1-2.118-5.52V9A6.75 6.75 0 0 0 12 2.25ZM9.75 18c0-.034 0-.067.002-.1a25.05 25.05 0 0 0 4.496 0l.002.1a2.25 2.25 0 1 1-4.5 0Z" clip-rule="evenodd" />
            </svg>
            <span
              v-if="unreadCount > 0"
              class="absolute -top-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#f00717] text-white text-[11px] font-bold flex items-center justify-center shadow-sm"
            >
              {{ unreadCount > 9 ? '9+' : unreadCount }}
            </span>
          </button>

          <!-- Figma Frame353-style Notification Popover -->
          <Transition name="am-pop">
            <div
              v-if="notifOpen"
              role="dialog"
              aria-label="Notificaciones recientes"
              class="fixed right-3 top-16 lg:absolute lg:right-0 lg:top-12 w-[calc(100vw-1.5rem)] max-w-[400px] bg-[#f4f7fe] rounded-[20px] border border-[#e6e7e9] shadow-[0_18px_45px_rgba(0,55,112,0.18)] overflow-hidden z-50"
              @click.stop
            >
              <div class="bg-[#003770] text-white px-4 py-3 flex items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span class="font-bold text-sm">Notificaciones</span>
                  <span v-if="unreadCount > 0" class="px-2 py-0.5 rounded-full bg-[#007afc] text-[11px] font-bold">
                    {{ unreadCount }} nueva(s)
                  </span>
                </div>
                <div class="flex items-center gap-2">
                  <button
                    v-if="unreadCount > 0"
                    type="button"
                    class="text-[11px] font-semibold text-white/85 hover:text-white underline cursor-pointer"
                    @click="handleMarkAllRead"
                  >
                    Marcar leídas
                  </button>
                  <button
                    type="button"
                    aria-label="Actualizar notificaciones"
                    class="p-1 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
                    @click="handleRefreshNotifications"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4" :class="{ 'animate-spin': notificationsLoading }" aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                    </svg>
                  </button>
                </div>
              </div>

              <div class="max-h-[380px] overflow-y-auto p-2.5 space-y-2">
                <div v-if="notificationsLoading && notifications.length === 0" class="bg-white rounded-[16px] p-6 flex justify-center">
                  <span class="loading loading-spinner loading-md text-[#007afc]"></span>
                </div>

                <div v-else-if="notifications.length === 0" class="bg-white rounded-[16px] p-5 text-center text-xs text-[#686869]">
                  No tienes alertas pendientes por ahora.
                </div>

                <button
                  v-for="item in notifications"
                  :key="item.id"
                  type="button"
                  class="w-full text-left bg-white rounded-[16px] overflow-hidden shadow-[0_4px_8px_rgba(0,0,0,0.06)] flex items-stretch hover:bg-[#ffffff] hover:shadow-[0_6px_14px_rgba(0,55,112,0.10)] transition-all cursor-pointer"
                  :class="{ 'opacity-75': item.read }"
                  @click="openNotification(item)"
                >
                  <div class="w-3 shrink-0" :class="stripeClass(item.tone)"></div>
                  <div class="flex-1 p-3 flex items-start gap-2.5 min-w-0">
                    <span class="mt-0.5 shrink-0" :class="iconColorClass(item.tone)">
                      <svg v-if="item.tone === 'success'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5" aria-hidden="true">
                        <path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z" clip-rule="evenodd" />
                      </svg>
                      <svg v-else-if="item.tone === 'error'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5" aria-hidden="true">
                        <path fill-rule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003ZM12 8.25a.75.75 0 0 1 .75.75v3.75a.75.75 0 0 1-1.5 0V9a.75.75 0 0 1 .75-.75Zm0 8.25a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z" clip-rule="evenodd" />
                      </svg>
                      <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5" aria-hidden="true">
                        <path d="M12 .75a8.25 8.25 0 0 0-4.135 15.39c.686.398 1.115 1.008 1.134 1.623a.75.75 0 0 0 .577.706c.352.083.71.148 1.074.195.323.041.6-.218.6-.544v-4.661a6.714 6.714 0 0 1-.937-.171.75.75 0 1 1 .374-1.453 5.261 5.261 0 0 0 2.626 0 .75.75 0 1 1 .374 1.452 6.712 6.712 0 0 1-.937.172v4.66c0 .327.277.586.6.545.364-.047.722-.112 1.074-.195a.75.75 0 0 0 .577-.706c.02-.615.448-1.225 1.134-1.623A8.25 8.25 0 0 0 12 .75Z" />
                        <path fill-rule="evenodd" d="M9.013 19.9a.75.75 0 0 1 .877-.597 11.319 11.319 0 0 0 4.22 0 .75.75 0 1 1 .28 1.473 12.819 12.819 0 0 1-4.78 0 .75.75 0 0 1-.597-.876ZM9.754 22.344a.75.75 0 0 1 .824-.668 13.682 13.682 0 0 0 2.844 0 .75.75 0 1 1 .156 1.492 15.156 15.156 0 0 1-3.156 0 .75.75 0 0 1-.668-.824Z" clip-rule="evenodd" />
                      </svg>
                    </span>
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center justify-between gap-2">
                        <p class="font-bold text-xs text-[#333333] truncate">{{ item.title }}</p>
                        <span v-if="!item.read" class="h-2 w-2 rounded-full bg-[#007afc] shrink-0"></span>
                      </div>
                      <p class="text-xs text-[#686869] line-clamp-2 mt-0.5">{{ item.reason }}</p>
                      <p class="text-[10px] font-semibold text-[#686869]/80 mt-1">{{ item.timestamp }}</p>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </Transition>
        </div>
      </div>

      <main id="main-content" class="flex-1 p-4 md:px-8 md:py-5 max-w-7xl w-full mx-auto">
        <slot />
      </main>
    </div>

    <!-- Navy Sidebar (ONLY visible after login) -->
    <aside class="drawer-side z-20 am-sidebar-enter">
      <label for="app-drawer" aria-label="Cerrar menú de navegación" class="drawer-overlay"></label>
      <div class="w-[250px] min-h-full bg-[#003770] text-white flex flex-col justify-between py-8">
        <div>
          <!-- Brand Logo matching Figma Reserva de Aulas -->
          <div class="flex items-center gap-3 px-7 mb-7">
            <svg width="24" height="44" viewBox="0 0 24 44" fill="none" aria-hidden="true" class="shrink-0">
              <rect x="0" y="3" width="6" height="38" rx="1.5" fill="#E30613" />
              <rect x="9" y="0" width="6" height="41" rx="1.5" fill="#E30613" />
              <rect x="18" y="6" width="6" height="35" rx="1.5" fill="#E30613" />
            </svg>
            <div class="leading-tight">
              <span class="block font-extrabold text-[22px] tracking-tight text-white">AulaMentor</span>
              <span class="block font-bold text-[18px] tracking-tight text-white/95">AI</span>
            </div>
          </div>

          <!-- User Identity White Card -->
          <div class="px-6 mb-8">
            <div class="bg-white text-[#333333] rounded-[20px] px-4 py-3 shadow-[0_4px_10px_rgba(0,0,0,0.12)]">
              <p class="font-semibold text-[15px] leading-snug truncate">
                {{ authStore.user?.display_name || 'Usuario Activo' }}
              </p>
              <p class="text-[12px] text-[#686869] truncate">
                {{ authStore.user?.email }}
              </p>
            </div>
          </div>

          <!-- Navigation Links -->
          <nav aria-label="Menú principal" class="flex flex-col gap-2">
            <template v-if="authStore.isTeacher">
              <NuxtLink
                to="/teacher/courses"
                class="flex items-center gap-3 px-5 py-3 text-[16px] font-semibold text-white/65 hover:text-white hover:bg-white/10 transition-colors"
                active-class="!bg-white/25 !text-white border-l-4 border-white"
                @click="playClick()"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6 shrink-0" aria-hidden="true">
                  <path d="M11.7 2.805a.75.75 0 0 1 .6 0A60.65 60.65 0 0 1 22.83 8.72a.75.75 0 0 1-.231 1.337 49.948 49.948 0 0 0-9.902 3.912l-.003.002c-.114.06-.227.119-.34.18a.75.75 0 0 1-.707 0A50.88 50.88 0 0 0 7.5 12.173v-.224c0-.131.067-.248.172-.311a54.615 54.615 0 0 1 4.653-2.52.75.75 0 0 0-.65-1.352 56.123 56.123 0 0 0-4.78 2.589 1.858 1.858 0 0 0-.859 1.228 49.803 49.803 0 0 0-4.634-1.527.75.75 0 0 1-.231-1.337A60.653 60.653 0 0 1 11.7 2.805Z" />
                  <path d="M13.06 15.473a48.45 48.45 0 0 1 7.666-3.282c.134 1.414.22 2.843.255 4.284a.75.75 0 0 1-.46.711 47.87 47.87 0 0 0-8.105 4.342.75.75 0 0 1-.832 0 47.87 47.87 0 0 0-8.104-4.342.75.75 0 0 1-.461-.71c.035-1.442.121-2.87.255-4.286.921.304 1.83.634 2.726.99v1.27a1.5 1.5 0 0 0-.14 2.508c-.09.38-.222.753-.397 1.11.452.213.901.434 1.346.66a6.727 6.727 0 0 0 .551-1.607 1.5 1.5 0 0 0 .14-2.67v-.645a48.549 48.549 0 0 1 3.44 1.667 2.25 2.25 0 0 0 2.12 0Z" />
                </svg>
                <span>Cursos y Unidades</span>
              </NuxtLink>

              <NuxtLink
                to="/teacher/questions"
                class="flex items-center gap-3 px-5 py-3 text-[16px] font-semibold text-white/65 hover:text-white hover:bg-white/10 transition-colors"
                active-class="!bg-white/25 !text-white border-l-4 border-white"
                @click="playClick()"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6 shrink-0" aria-hidden="true">
                  <path fill-rule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 9a.75.75 0 0 0-1.5 0v2.25H9a.75.75 0 0 0 0 1.5h2.25V15a.75.75 0 0 0 1.5 0v-2.25H15a.75.75 0 0 0 0-1.5h-2.25V9Z" clip-rule="evenodd" />
                </svg>
                <span>Banco de Preguntas</span>
              </NuxtLink>

              <NuxtLink
                to="/teacher/analytics"
                class="flex items-center gap-3 px-5 py-3 text-[16px] font-semibold text-white/65 hover:text-white hover:bg-white/10 transition-colors"
                active-class="!bg-white/25 !text-white border-l-4 border-white"
                @click="playClick()"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6 shrink-0" aria-hidden="true">
                  <path d="M3.75 3a.75.75 0 0 0-.75.75v16.5c0 .414.336.75.75.75h16.5a.75.75 0 0 0 0-1.5H4.5V3.75A.75.75 0 0 0 3.75 3Z" />
                  <path d="M8.25 15a.75.75 0 0 1 .75.75v2.25H7.5v-2.25a.75.75 0 0 1 .75-.75Zm4.5-4.5a.75.75 0 0 1 .75.75V18h-1.5v-6.75a.75.75 0 0 1 .75-.75Zm4.5-4.5a.75.75 0 0 1 .75.75V18h-1.5V6.75a.75.75 0 0 1 .75-.75Z" />
                </svg>
                <span>Analítica Grupal</span>
              </NuxtLink>
            </template>

            <template v-else>
              <NuxtLink
                to="/student/courses"
                class="flex items-center gap-3 px-5 py-3 text-[16px] font-semibold text-white/65 hover:text-white hover:bg-white/10 transition-colors"
                active-class="!bg-white/25 !text-white border-l-4 border-white"
                @click="playClick()"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6 shrink-0" aria-hidden="true">
                  <path d="M8.25 10.875a2.625 2.625 0 1 1 5.25 0 2.625 2.625 0 0 1-5.25 0Z" />
                  <path fill-rule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm-1.125 4.5a4.125 4.125 0 1 0 2.338 7.524l2.007 2.006a.75.75 0 1 0 1.06-1.06l-2.006-2.007a4.125 4.125 0 0 0-3.399-6.463Z" clip-rule="evenodd" />
                </svg>
                <span>Catálogo de Cursos</span>
              </NuxtLink>

              <NuxtLink
                to="/student/progress"
                class="flex items-center gap-3 px-5 py-3 text-[16px] font-semibold text-white/65 hover:text-white hover:bg-white/10 transition-colors"
                active-class="!bg-white/25 !text-white border-l-4 border-white"
                @click="playClick()"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6 shrink-0" aria-hidden="true">
                  <path d="M11.25 4.533A9.707 9.707 0 0 0 6 3a9.735 9.735 0 0 0-3.25.555.75.75 0 0 0-.5.707v14.25a.75.75 0 0 0 1 .707A8.237 8.237 0 0 1 6 18.75c1.995 0 3.823.707 5.25 1.886V4.533ZM12.75 20.636A8.214 8.214 0 0 1 18 18.75c.966 0 1.89.166 2.75.47a.75.75 0 0 0 1-.708V4.262a.75.75 0 0 0-.5-.707A9.735 9.735 0 0 0 18 3a9.707 9.707 0 0 0-5.25 1.533v16.103Z" />
                </svg>
                <span>Progreso y Guía</span>
              </NuxtLink>
            </template>

            <button
              type="button"
              class="flex items-center gap-3 px-5 py-3 text-[16px] font-semibold text-white/70 hover:text-white hover:bg-white/10 transition-colors text-left cursor-pointer mt-2"
              @click="handleLogout"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6 shrink-0" aria-hidden="true">
                <path fill-rule="evenodd" d="M7.5 3.75A1.5 1.5 0 0 0 6 5.25v13.5a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5V15a.75.75 0 0 1 1.5 0v3.75a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3V5.25a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3V9A.75.75 0 0 1 15 9V5.25a1.5 1.5 0 0 0-1.5-1.5h-6Zm10.72 4.72a.75.75 0 0 1 1.06 0l3 3a.75.75 0 0 1 0 1.06l-3 3a.75.75 0 1 1-1.06-1.06l1.72-1.72H9a.75.75 0 0 1 0-1.5h10.94l-1.72-1.72a.75.75 0 0 1 0-1.06Z" clip-rule="evenodd" />
              </svg>
              <span>Cerrar sesión</span>
            </button>
          </nav>
        </div>

        <div class="px-5 pt-6">
          <p class="text-center text-xs text-white/70 tracking-tight">
            AulaMentor AI · Aprendizaje Adaptativo
          </p>
        </div>
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
import type { AppNotification, NotificationTone } from '~/composables/useNotifications'

const authStore = useAuthStore()
const { soundEnabled, toggleSound, playClick, playLogout } = useUiSound()
const {
  notifications,
  notificationsLoading,
  notificationsLoadedUid,
  bellRinging,
  unreadCount,
  refreshNotifications,
  markRead,
  markAllRead,
  clearNotifications
} = useNotifications()

const notifOpen = ref(false)
const notifContainerRef = ref<HTMLElement | null>(null)

const roleLabel = computed(() => {
  const role = authStore.user?.role
  if (role === 'teacher') return 'Modo Docente'
  if (role === 'admin') return 'Modo Administrador'
  return 'Modo Estudiante'
})

const stripeClass = (tone: NotificationTone) => ({
  warning: 'bg-[#ffb547]',
  error: 'bg-[#f00717]',
  success: 'bg-[#01b574]',
  info: 'bg-[#007afc]'
}[tone])

const iconColorClass = (tone: NotificationTone) => ({
  warning: 'text-[#ffb547]',
  error: 'text-[#f00717]',
  success: 'text-[#01b574]',
  info: 'text-[#007afc]'
}[tone])

const toggleDropdown = () => {
  playClick()
  notifOpen.value = !notifOpen.value
  if (notifOpen.value) {
    void refreshNotifications()
  }
}

const handleRefreshNotifications = () => {
  playClick()
  void refreshNotifications()
}

const handleMarkAllRead = () => {
  playClick()
  markAllRead()
}

const openNotification = async (item: AppNotification) => {
  playClick()
  markRead(item.id)
  notifOpen.value = false
  if (item.to) {
    await navigateTo(item.to)
  }
}

const handleLogout = async () => {
  playLogout()
  notifOpen.value = false
  clearNotifications()
  await authStore.logout()
  await navigateTo('/login')
}

watch(
  () => authStore.user?.uid,
  (uid) => {
    if (authStore.isAuthenticated && uid && notificationsLoadedUid.value !== uid) {
      void refreshNotifications()
    }
  },
  { immediate: true }
)

const onDocClick = (event: MouseEvent) => {
  if (!notifOpen.value) return
  if (notifContainerRef.value && !notifContainerRef.value.contains(event.target as Node)) {
    notifOpen.value = false
  }
}

const onKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && notifOpen.value) {
    notifOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKeyDown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKeyDown)
})
</script>
