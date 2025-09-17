import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Label {
  text: string
}

export interface Account {
  id: string
  labels: Label[]
  type: 'LDAP' | 'Локальная'
  login: string
  password: string | null
  errors?: Partial<Record<'labels' | 'login' | 'password', string>>
}

const validateLogin = (value: string): string | null => {
  if (!value.trim()) return 'Логин обязателен'
  if (value.length > 100) return 'Логин не может превышать 100 символов'
  return null
}

const validatePassword = (value: string): string | null => {
  if (!value.trim()) return 'Пароль обязателен'
  if (value.length > 100) return 'Пароль не может превышать 100 символов'
  return null
}

const parseAndValidateLabels = (value: string): { labels: Label[]; error: string | null } => {
  if (value.length > 50) return { labels: [], error: 'Метка не может превышать 50 символов' }
  const tags = value
    .split(';')
    .map((tag) => tag.trim())
    .filter(Boolean)
  if (tags.length === 0) return { labels: [], error: 'Метка не может быть пустой' }
  return { labels: tags.map((text) => ({ text })), error: null }
}

export const useAccountsStore = defineStore(
  'accounts',
  () => {
    const accounts = ref<Account[]>([])

    const hasErrors = computed(() =>
      accounts.value.some((acc) => Object.keys(acc.errors || {}).length > 0),
    )

    const addAccount = () => {
      const newAccount: Account = {
        id: crypto.randomUUID(),
        labels: [],
        type: 'Локальная',
        login: '',
        password: null,
        errors: {},
      }
      accounts.value.push(newAccount)
      console.log('Added empty account')
    }

    const removeAccount = (id: string) => {
      const index = accounts.value.findIndex((acc) => acc.id === id)
      if (index > -1) {
        accounts.value.splice(index, 1)
      }
    }

    const updateAccount = (id: string, field: keyof Account, value: string) => {
      const account = accounts.value.find((acc) => acc.id === id)
      if (!account) return

      let error: string | null = null
      const newErrors = { ...account.errors }

      switch (field) {
        case 'login':
          error = validateLogin(value)
          account.login = value
          break
        case 'password':
          if (account.type === 'LDAP') {
            account.password = null
            delete newErrors.password
            return
          }
          error = validatePassword(value)
          account.password = value
          break
        case 'type':
          account.type = value as Account['type']
          if (value === 'LDAP') {
            account.password = null
            delete newErrors.password
          }
          return
        case 'labels':
          const { labels, error: labelsError } = parseAndValidateLabels(value)
          account.labels = labels
          error = labelsError
          break
        default:
          return
      }

      if (error) {
        newErrors[field] = error
      } else {
        delete newErrors[field]
      }
      account.errors = newErrors

      if (Object.keys(newErrors).length === 0) {
        delete account.errors
      }
    }

    const initSeed = () => {
      if (accounts.value.length === 0) {
        const seedAccount: Account = {
          id: 'seed-1',
          labels: [{ text: 'test' }, { text: 'demo' }],
          type: 'Локальная',
          login: 'user@example.com',
          password: 'password123',
          errors: undefined,
        }
        accounts.value.push(seedAccount)
        console.log('Seeded test account')
      }
    }

    initSeed()

    return {
      accounts,
      hasErrors,
      addAccount,
      removeAccount,
      updateAccount,
    }
  },
  {
    // весь state в localStorage
    persist: true,
  },
)
