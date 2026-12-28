<template>
  <main class="flex min-h-screen items-center justify-center px-4 py-12">
    <div class="w-full max-w-md space-y-6 text-center">
      <h1 class="text-2xl font-semibold">404 · {{ t('errors.pageNotFound') }}</h1>
      <div class="flex flex-wrap justify-center gap-3">
        <button type="button" class="btn btn-secondary" @click="goBack">
          <Icon name="arrowLeft" size="sm" aria-hidden="true" />
          {{ t('common.back') }}
        </button>
        <router-link to="/dashboard" class="btn btn-primary">
          {{ t('nav.dashboard') }}
        </router-link>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import Icon from '@/components/icons/Icon.vue'

const { t } = useI18n()
const router = useRouter()

function goBack(): void {
  router.back()
}
</script>
