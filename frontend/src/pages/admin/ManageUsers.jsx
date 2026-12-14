import { useCallback, useEffect, useState } from "react"
import toast from "react-hot-toast"
import { Trash2, Users, UserRound, ShieldCheck, RefreshCw } from "lucide-react"

import api from "../../utils/api"
import Spinner from "../../components/Spinner"
import { useAuth } from "../../context/AuthContext"
import { errMsg, formatDate } from "../../utils/format"

export default function ManageUsers() {
  const { user: me } = useAuth()

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async () => {
    try {
      setLoading(true)

      const { data } = await api.get("/users")
      const rows = data?.data?.users || data?.data || []

      setUsers(Array.isArray(rows) ? rows : [])
    } catch (error) {
      toast.error(errMsg(error))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const setRole = async (id, role) => {
    const confirmed = window.confirm(
      `Are you sure you want to change this user's role to ${role}?`,
    )

    if (!confirmed) return

    try {
      setBusyId(id)

      await api.patch(`/users/${id}/role`, { role })

      toast.success("User role updated successfully.")
      await load()
    } catch (error) {
      toast.error(errMsg(error))
    } finally {
      setBusyId(null)
    }
  }

  const remove = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this user? This action cannot be undone.",
    )

    if (!confirmed) return

    try {
      setBusyId(id)

      await api.delete(`/users/${id}`)

      toast.success("User deleted successfully.")
      await load()
    } catch (error) {
      toast.error(errMsg(error))
    } finally {
      setBusyId(null)
    }
  }

  const getUserId = (user) => user?._id || user?.id

  const currentUserId = getUserId(me)

  if (loading) {
    return <Spinner full />
  }

  const adminCount = users.filter(
    (item) => item.role?.toLowerCase() === "admin",
  ).length

  const customerCount = users.filter(
    (item) => item.role?.toLowerCase() === "customer",
  ).length

  return (
    <div className="space-y-7 text-white">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b8f52a]">
            Store management
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Manage Users
          </h1>

          <p className="mt-2 text-sm text-[#a3afa5]">
            Manage customer accounts and administrator access.
          </p>
        </div>

        <button
          type="button"
          onClick={load}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#17231a] px-4 py-3 text-sm font-semibold text-[#dce8dd] transition hover:border-[#b8f52a]/30 hover:text-[#b8f52a]"
        >
          <RefreshCw size={16} />
          Refresh users
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#17231a] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#a3afa5]">Total users</p>
            <Users size={20} className="text-[#b8f52a]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{users.length}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#17231a] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#a3afa5]">Customers</p>
            <UserRound size={20} className="text-blue-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{customerCount}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#17231a] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#a3afa5]">Administrators</p>
            <ShieldCheck size={20} className="text-[#b8f52a]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{adminCount}</p>
        </div>
      </div>

      {/* Users table */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#17231a] shadow-lg shadow-black/10">
        <div className="border-b border-white/10 px-5 py-4">
          <h2 className="font-semibold text-white">All Users</h2>
          <p className="mt-1 text-xs text-[#a3afa5]">
            Review accounts and manage user roles.
          </p>
        </div>

        {users.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Users size={38} className="mx-auto text-[#718075]" />

            <h3 className="mt-4 font-semibold text-white">No users found</h3>

            <p className="mt-2 text-sm text-[#a3afa5]">
              Registered users will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-[#1d2b20] text-xs uppercase tracking-wider text-[#a3afa5]">
                <tr>
                  <th className="px-5 py-4 font-medium">User</th>
                  <th className="px-5 py-4 font-medium">Email</th>
                  <th className="px-5 py-4 font-medium">Joined</th>
                  <th className="px-5 py-4 font-medium">Role</th>
                  <th className="px-5 py-4 text-right font-medium">Action</th>
                </tr>
              </thead>

              <tbody>
                {users.map((item) => {
                  const isSelf = getUserId(item) === currentUserId
                  const isBusy = busyId === getUserId(item)
                  const role = item.role?.toLowerCase() || "customer"

                  return (
                    <tr
                      key={getUserId(item)}
                      className="border-t border-white/[0.06] transition hover:bg-white/[0.025]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#b8f52a]/10 text-sm font-bold text-[#b8f52a]">
                            {(item.name || "U").charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-white">
                              {item.name || "Unnamed user"}
                            </p>

                            {isSelf && (
                              <span className="mt-1 inline-block rounded-md bg-[#b8f52a]/10 px-2 py-0.5 text-[10px] font-semibold text-[#b8f52a]">
                                You
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-[#a3afa5]">
                        {item.email}
                      </td>

                      <td className="px-5 py-4 text-xs text-[#a3afa5]">
                        {formatDate(item.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={role}
                          disabled={isSelf || isBusy}
                          onChange={(event) =>
                            setRole(getUserId(item), event.target.value)
                          }
                          className="rounded-lg border border-white/10 bg-[#0d1510] px-3 py-2 text-xs font-medium capitalize text-white outline-none transition focus:border-[#b8f52a] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <option value="customer">Customer</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => remove(getUserId(item))}
                          disabled={isSelf || isBusy}
                          title={
                            isSelf
                              ? "You cannot delete your own account."
                              : "Delete user"
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Trash2 size={14} />
                          {isBusy ? "Please wait..." : "Delete"}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
