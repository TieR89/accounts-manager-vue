<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { EyeIcon, EyeSlashIcon, TrashIcon } from '@heroicons/vue/24/outline'
import { useAccountsStore } from '@/stores/accounts'

const accountsStore = useAccountsStore()

const accountInput = reactive({
  labels: {} as Record<string, string>,
  type: {} as Record<string, string>,
  login: {} as Record<string, string>,
  password: {} as Record<string, string>
})

const showPassword = ref<Record<string, boolean>>({})

let debounceTimer: NodeJS.Timeout | null = null

watch(
  () => accountsStore.accounts,
  (newAccounts) => {
    newAccounts.forEach(acc => {
      accountInput.labels[acc.id] = acc.labels.map(l => l.text).join('; ') || ''
      accountInput.type[acc.id] = acc.type
      accountInput.login[acc.id] = acc.login
      accountInput.password[acc.id] = acc.password || ''
      if (showPassword.value[acc.id] === undefined) showPassword.value[acc.id] = false
    })
  },
  { immediate: true, deep: true }
)

const debouncedUpdate = (id: string, field: keyof typeof accountInput, value: string) => {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    accountsStore.updateAccount(id, field, value)
  }, 300)
}

const togglePassword = (id: string) => {
  showPassword.value[id] = !showPassword.value[id]
}
</script>

<template>
  <div>
    <!-- Глобальный баннер ошибок (если есть в store) -->
    <div v-if="accountsStore.hasErrors" class="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4 rounded">
      <div class="flex">
        <div class="ml-3">
          <p class="text-sm text-yellow-700">Есть ошибки в форме. Проверьте обязательные поля.</p>
        </div>
      </div>
    </div>

    <!-- Подсказка для метки -->
    <p class="text-sm text-gray-500 mb-4">
      Для метки вводите текстовые значения через знак ';', максимум 50 символов.
    </p>

    <!-- Список учетных записей -->
    <div v-for="account in accountsStore.accounts" :key="account.id" class="bg-white shadow-md rounded-lg p-6 mb-4 border">
      <!-- Метка -->
      <div class="mb-4">
        <label class="block text-sm font-medium text-gray-700 mb-1">Метка</label>
        <input
          v-model="accountInput.labels[account.id]"
          type="text"
          maxlength="50"
          @blur="debouncedUpdate(account.id, 'labels', accountInput.labels[account.id])"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
          :class="{ 'border-red-500 focus:border-red-500': account.errors?.labels }"
          placeholder="tag1; tag2; tag3"
        />
        <!-- Chips с parsed labels (preview) -->
        <div v-if="account.labels.length > 0" class="flex flex-wrap gap-1 mt-2">
          <span
            v-for="label in account.labels"
            :key="label.text"
            class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
          >
            {{ label.text }}
          </span>
        </div>
        <p v-if="account.errors?.labels" class="text-red-500 text-xs mt-1">{{ account.errors.labels }}</p>
      </div>

      <!-- Тип записи -->
      <div class="mb-4">
        <label class="block text-sm font-medium text-gray-700 mb-1">Тип записи</label>
        <select
          v-model="accountInput.type[account.id]"
          @change="debouncedUpdate(account.id, 'type', accountInput.type[account.id])"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
        >
          <option value="Локальная">Локальная</option>
          <option value="LDAP">LDAP</option>
        </select>
      </div>

      <!-- Логин -->
      <div class="mb-4">
        <label class="block text-sm font-medium text-gray-700 mb-1">Логин</label>
        <input
          v-model="accountInput.login[account.id]"
          type="text"
          maxlength="100"
          @blur="debouncedUpdate(account.id, 'login', accountInput.login[account.id])"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
          :class="{ 'border-red-500 focus:border-red-500': account.errors?.login }"
          placeholder="Введите логин"
        />
        <p v-if="account.errors?.login" class="text-red-500 text-xs mt-1">{{ account.errors.login }}</p>
      </div>

      <!-- Пароль (условный) -->
      <div v-if="account.type === 'Локальная'" class="mb-4">
        <label class="block text-sm font-medium text-gray-700 mb-1">Пароль</label>
        <div class="relative">
          <input
            :type="showPassword[account.id] ? 'text' : 'password'"
            v-model="accountInput.password[account.id]"
            maxlength="100"
            @blur="debouncedUpdate(account.id, 'password', accountInput.password[account.id])"
            class="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
            :class="{ 'border-red-500 focus:border-red-500': account.errors?.password }"
            placeholder="Введите пароль"
          />
          <button
            type="button"
            @click="togglePassword(account.id)"
            class="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
            aria-label="Toggle password visibility"
          >
            <EyeIcon v-if="!showPassword[account.id]" class="h-5 w-5 text-gray-400" />
            <EyeSlashIcon v-else class="h-5 w-5 text-gray-400" />
          </button>
        </div>
        <p v-if="account.errors?.password" class="text-red-500 text-xs mt-1">{{ account.errors.password }}</p>
      </div>

      <!-- Кнопка удаления -->
      <div class="flex justify-end p-4">
        <button
          type="button"
          @click="accountsStore.removeAccount(account.id)"
          class="inline-flex items-center px-3 py-1 text-sm font-medium text-red-700 bg-red-100 rounded-md hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
        >
          <TrashIcon class="h-4 w-4 mr-1" aria-hidden="true" />
          Удалить
        </button>
      </div>
    </div>

    <!-- Заглушка если пусто -->
    <div v-if="accountsStore.accounts.length === 0" class="text-center py-12">
      <p class="text-gray-500 text-lg">Нет учетных записей. Добавьте первую!</p>
    </div>
  </div>
</template>
