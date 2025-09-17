<script setup lang="ts">
import { PlusIcon } from '@heroicons/vue/24/outline'
import AccountsForm from '@/components/AccountsForm.vue'
import { useAccountsStore } from '@/stores/accounts'

const accountsStore = useAccountsStore()
</script>

<template>
  <div class="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
    <div class="max-w-4xl mx-auto">
      <!-- Заголовок и кнопка -->
      <div class="flex justify-between items-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Учетные записи</h1>
        <button
          type="button"
          class="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 shadow-sm"
          @click="accountsStore.addAccount"
        >
          <PlusIcon class="h-5 w-5" aria-hidden="true" />
          Добавить
        </button>
      </div>
      <!-- Форма -->
      <AccountsForm />
    </div>
  </div>
</template>
