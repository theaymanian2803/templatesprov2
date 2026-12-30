import { useQuery } from "@tanstack/react-query"
import { useAuth } from "@/contexts/AuthContext"
import { hasAllAccessPass } from "@/server/functions/orders"
import { ALL_ACCESS_PRICE } from "@/lib/pricing"

export { ALL_ACCESS_PRICE }

export const useAllAccessPass = () => {
  const { user } = useAuth()
  return useQuery({ queryKey: ["all-access-pass", user?.id], queryFn: async () => hasAllAccessPass(), enabled: !!user })
}
