import { QueryClient } from '@tanstack/react-query'

// Configuração do cache do TanStack Query.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // dados ficam "frescos" por 30s antes de buscar de novo
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})
