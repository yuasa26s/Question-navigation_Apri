'use client'

export type UserInsight = {
  name: string
  team: string
  tenure: string
  main_block_type: string
}

export const UserInsightList = ({ users = [] }: { users: UserInsight[] }) => {
  return (
    <div className="space-y-4">
      {users.map((user, i) => (
        <div key={i} className="border-b border-gray-100 pb-4 last:border-b-0">
          <p className="text-[14px] font-bold text-gray-900">{user.name}</p>
          <p className="mt-1 text-[13px] text-gray-500">
            {user.team} {user.tenure}
          </p>
          <p className="mt-1 text-[13px] font-medium text-gray-700">
            {user.main_block_type}
          </p>
        </div>
      ))}
    </div>
  )
}
