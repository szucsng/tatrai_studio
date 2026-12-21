'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { signOut } from '@/lib/auth-client'
import Link from 'next/link'
import Image from 'next/image'
import { CalendarIcon, UsersIcon, GalleryIcon, EditIcon, TrashIcon, UploadIcon } from '@/components/Icons'

type Event = {
  id: string
  name: string
  description: string | null
  date: string
  images: { id: string; filename: string; path: string; thumbPath?: string; mediumPath?: string | null; createdAt?: string }[]
  organizers?: { user: { id: string; name: string; email: string } }[]
}

type User = {
  id: string
  name: string
  email: string
  emailVerified: boolean
  image: string | null
  role?: string
  createdAt?: string
}

type Stats = {
  totalEvents: number
  totalImages: number
  recentEvents: number
}

type ContactMessage = {
  id: string
  name: string
  email: string
  subject: string | null
  message: string
  read: boolean
  createdAt: string
}

export default function AdminPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [events, setEvents] = useState<Event[]>([])
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [stats, setStats] = useState<Stats>({ totalEvents: 0, totalImages: 0, recentEvents: 0 })
  const [activeTab, setActiveTab] = useState<'dashboard' | 'events' | 'profile' | 'organizers' | 'messages'>('dashboard')
  const [users, setUsers] = useState<User[]>([])
  const [messages, setMessages] = useState<ContactMessage[]>([])

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    organizerIds: [] as string[],
  })

  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadStatus, setUploadStatus] = useState('')
  const [uploadingFile, setUploadingFile] = useState('')

  // Helper function to detect video files
  const isVideoFile = (filename: string): boolean => {
    const videoExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.m4v']
    return videoExtensions.some(ext => filename.toLowerCase().endsWith(ext))
  }

  useEffect(() => {
    loadUserData()
    loadEvents()
    loadMessages()
  }, [])

  useEffect(() => {
    calculateStats()
  }, [events])

  const loadUserData = async () => {
    try {
      const response = await fetch('/api/auth/session')
      if (response.ok) {
        const data = await response.json()
        if (data?.user) {
          setUser(data.user)
          setProfileData({
            ...profileData,
            name: data.user.name || '',
            email: data.user.email || '',
          })
        }
      }
    } catch (error) {
      console.error('Hiba a felhasználói adatok betöltése során:', error)
    }
  }

  const loadEvents = async () => {
    try {
      const response = await fetch('/api/admin/events', { cache: 'no-store' })
      if (response.ok) {
        const data = await response.json()
        setEvents(data)
      }
    } catch (error) {
      console.error('Hiba az események betöltése során:', error)
    }
  }

  const loadMessages = async () => {
    try {
      const response = await fetch('/api/admin/messages', { cache: 'no-store' })
      if (response.ok) {
        const data = await response.json()
        setMessages(data)
      }
    } catch (error) {
      console.error('Hiba az üzenetek betöltése során:', error)
    }
  }

  const toggleMessageRead = async (message: ContactMessage) => {
    try {
      const response = await fetch(`/api/admin/messages/${message.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ read: !message.read }),
      })

      if (response.ok) {
        setMessages((prev) =>
          prev.map((item) => (item.id === message.id ? { ...item, read: !item.read } : item))
        )
      } else {
        setError('Hiba az üzenet állapotának módosítása során')
      }
    } catch (error) {
      setError('Hiba az üzenet állapotának módosítása során')
    }
  }

  const deleteMessage = async (id: string) => {
    if (!confirm('Biztosan törölni szeretnéd ezt az üzenetet?')) {
      return
    }

    try {
      const response = await fetch(`/api/admin/messages/${id}`, { method: 'DELETE' })

      if (response.ok) {
        setMessages((prev) => prev.filter((item) => item.id !== id))
        setSuccess('Üzenet törölve')
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError('Hiba az üzenet törlése során')
      }
    } catch (error) {
      setError('Hiba az üzenet törlése során')
    }
  }

  const loadUsers = async () => {
    try {
      const response = await fetch('/api/admin/users', { cache: 'no-store' })
      if (response.ok) {
        const data = await response.json()
        setUsers(data)
      }
    } catch (error) {
      console.error('Hiba a felhasználók betöltése során:', error)
    }
  }

  const toggleOrganizerRole = async (userId: string, currentRole: string) => {
    try {
      const newRole = currentRole === 'organizer' ? 'user' : 'organizer'
      const response = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, role: newRole })
      })
      
      if (response.ok) {
        setSuccess(newRole === 'organizer' ? 'Szervező jogosultság hozzáadva' : 'Szervező jogosultság eltávolítva')
        loadUsers()
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError('Hiba a jogosultság módosítása során')
      }
    } catch (error) {
      console.error('Hiba:', error)
      setError('Hiba történt')
    }
  }

  const calculateStats = () => {
    const totalImages = events.reduce((sum, event) => sum + event.images.length, 0)
    const oneMonthAgo = new Date()
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1)
    const recentEvents = events.filter(event => new Date(event.date) >= oneMonthAgo).length

    setStats({
      totalEvents: events.length,
      totalImages,
      recentEvents,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')
    setUploadProgress(0)
    setUploadStatus('')

    if (!editingEvent && (!selectedFiles || selectedFiles.length === 0)) {
      setError('Kérlek válassz legalább egy fájlt (képet vagy videót)!')
      setLoading(false)
      return
    }

    try {
      const formDataToSend = new FormData()
      formDataToSend.append('name', formData.name)
      formDataToSend.append('description', formData.description)
      formDataToSend.append('date', formData.date)
      formDataToSend.append('organizerIds', JSON.stringify(formData.organizerIds))

      if (selectedFiles) {
        for (let i = 0; i < selectedFiles.length; i++) {
          formDataToSend.append('images', selectedFiles[i])
        }
      }

      const url = editingEvent 
        ? `/api/admin/events/${editingEvent.id}`
        : '/api/admin/events'
      
      const method = editingEvent ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        body: formDataToSend,
      })

      if (response.ok) {
        setSuccess(editingEvent ? 'Esemény sikeresen frissítve!' : 'Esemény sikeresen létrehozva!')
        setUploadStatus('Feldolgozás... Kérjük várjon!')
        setUploadProgress(100)
        
        setFormData({
          name: '',
          description: '',
          date: new Date().toISOString().split('T')[0],
          organizerIds: [],
        })
        setSelectedFiles(null)
        setEditingEvent(null)
        const fileInput = document.getElementById('images') as HTMLInputElement
        if (fileInput) fileInput.value = ''
        
        // Kicsit vár majd az első refresh
        setTimeout(async () => {
          await loadEvents()
          setUploadStatus('Képek feldolgozása... Kérjük várjon!')
        }, 1000)
        
        // Automata refresh néhány másodperc múlva hogy biztos az összes thumbnail létre legyen hozva
        setTimeout(async () => {
          await loadEvents()
          setUploadProgress(0)
          setUploadStatus('')
          setSuccess('Esemény és képek sikeresen feltöltve! Minden kép elérhető a weboldalon.')
        }, 4000)
        
        setTimeout(() => setSuccess(''), 3000)
      } else {
        const data = await response.json()
        setError(data.error || 'Hiba történt')
      }
    } catch (error) {
      setError('Hiba történt az esemény kezelése során')
    } finally {
      setLoading(false)
    }
  }

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const updateData: { name?: string; currentPassword?: string; newPassword?: string } = {}

      // Név frissítés, ha megváltozott
      if (profileData.name && profileData.name !== user?.name) {
        updateData.name = profileData.name
      }

      // Ha jelszó módosítás is van
      if (profileData.newPassword) {
        if (profileData.newPassword !== profileData.confirmPassword) {
          setError('Az új jelszavak nem egyeznek')
          setLoading(false)
          return
        }

        if (profileData.newPassword.length < 8) {
          setError('A jelszónak legalább 8 karakter hosszúnak kell lennie')
          setLoading(false)
          return
        }

        if (!profileData.currentPassword) {
          setError('Add meg a jelenlegi jelszavadat a módosításhoz')
          setLoading(false)
          return
        }

        updateData.currentPassword = profileData.currentPassword
        updateData.newPassword = profileData.newPassword
      }

      // Ha nincs mit frissíteni
      if (Object.keys(updateData).length === 0) {
        setError('Nincs mit frissíteni')
        setLoading(false)
        return
      }

      // API hívás a profil frissítéséhez
      const response = await fetch('/api/admin/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      })

      if (response.ok) {
        setSuccess('Profil sikeresen frissítve!')
        await loadUserData()
        setProfileData({
          ...profileData,
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        })
        setTimeout(() => setSuccess(''), 3000)
      } else {
        const data = await response.json()
        setError(data.error || 'Hiba történt a profil frissítése során')
      }
    } catch (error) {
      setError('Hiba történt a profil frissítése során')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (event: Event) => {
    setEditingEvent(event)
    setFormData({
      name: event.name,
      description: event.description || '',
      date: new Date(event.date).toISOString().split('T')[0],
      organizerIds: event.organizers?.map(o => o.user.id) || [],
    })
    setError('')
    setSuccess('')
    setActiveTab('events')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    loadUsers()
  }

  const handleCancelEdit = () => {
    setEditingEvent(null)
    setFormData({
      name: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      organizerIds: [],
    })
    setSelectedFiles(null)
    const fileInput = document.getElementById('images') as HTMLInputElement
    if (fileInput) fileInput.value = ''
  }

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm('Biztosan törölni szeretnéd ezt az eseményt?')) {
      return
    }

    try {
      const response = await fetch(`/api/admin/events/${eventId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setSuccess('Esemény sikeresen törölve!')
        await loadEvents()
        setTimeout(() => setSuccess(''), 3000)
      } else {
        const data = await response.json()
        setError(data.error || 'Hiba történt')
      }
    } catch (error) {
      setError('Hiba történt az esemény törlése során')
    }
  }

  const handleDeleteImage = async (eventId: string, imageId: string) => {
    if (!confirm('Biztosan törölni szeretnéd ezt a fájlt (képet vagy videót)?')) {
      return
    }

    try {
      const response = await fetch(`/api/admin/events/${eventId}/images/${imageId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setSuccess('Fájl sikeresen törölve!')
        await loadEvents()
        setTimeout(() => setSuccess(''), 3000)
      } else {
        const data = await response.json()
        setError(data.error || 'Hiba történt')
      }
    } catch (error) {
      setError('Hiba történt a fájl törlése során')
    }
  }

  const handleLogout = async () => {
    await signOut()
    router.push('/')
  }

  const unreadMessages = messages.filter((message) => !message.read).length

  const adminTabClass = (isActive: boolean) =>
    `flex shrink-0 items-center gap-2 border-b-2 px-0 py-3 text-sm transition-colors ${
      isActive ? 'border-[#E0A458] text-[#E0A458]' : 'border-transparent text-white/55 hover:text-white/85'
    }`

  return (
    <div className="min-h-screen relative">
      <div className="grain" />
      <div className="fixed inset-0 -z-10 bg-[#0b1016]" />
      
      <div className="sticky top-0 z-50 border-b border-white/10 bg-[#0b1016]">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 md:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <Image
              src="/logo.png"
              alt="Tátrai Levente"
              width={36}
              height={36}
              priority
              className="object-contain"
            />
            <div>
              <Link href="/" className="block text-sm font-medium uppercase tracking-[0.16em] text-white/90">
                Tátrai Levente
              </Link>
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#E0A458]">Admin</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/galeria"
              className="inline-flex items-center gap-2 border border-white/10 px-3 py-2 text-xs text-white/70 transition-colors hover:border-[#E0A458]/40 hover:text-[#E0A458]"
            >
              <GalleryIcon className="h-4 w-4" />
              Galéria
            </Link>

            <div className="flex items-center gap-3 border border-white/10 bg-white/[0.03] px-3 py-1.5">
              <div className="flex h-8 w-8 items-center justify-center bg-[#E0A458] text-sm font-semibold text-[#0b1016]">
                {user?.name?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-medium text-white/85">{user?.name || 'Admin'}</p>
                <p className="text-[10px] uppercase tracking-[0.14em] text-white/40">{user?.role || 'admin'}</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="border border-red-500/30 px-3 py-2 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/10"
            >
              Kijelentkezés
            </button>
          </div>
        </div>

        <div className="mx-auto w-full max-w-6xl px-4 md:px-8">
          <nav className="flex gap-6 overflow-x-auto" aria-label="Admin navigáció">
            <button
              onClick={() => setActiveTab('dashboard')}
              aria-current={activeTab === 'dashboard' ? 'page' : undefined}
              className={adminTabClass(activeTab === 'dashboard')}
            >
              <CalendarIcon className="h-4 w-4" />
              Dashboard
            </button>
            <button
              onClick={() => {
                setActiveTab('events')
                loadUsers()
              }}
              aria-current={activeTab === 'events' ? 'page' : undefined}
              className={adminTabClass(activeTab === 'events')}
            >
              <GalleryIcon className="h-4 w-4" />
              Események
            </button>
            {user?.role === 'admin' && (
              <button
                onClick={() => {
                  setActiveTab('messages')
                  loadMessages()
                }}
                aria-current={activeTab === 'messages' ? 'page' : undefined}
                className={adminTabClass(activeTab === 'messages')}
              >
                <i className="fas fa-envelope text-xs" aria-hidden="true" />
                Üzenetek
                {unreadMessages > 0 && (
                  <span className="rounded-full bg-[#E0A458] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-[#0b1016]">
                    {unreadMessages}
                  </span>
                )}
              </button>
            )}
            <button
              onClick={() => setActiveTab('profile')}
              aria-current={activeTab === 'profile' ? 'page' : undefined}
              className={adminTabClass(activeTab === 'profile')}
            >
              <UsersIcon className="h-4 w-4" />
              Profil
            </button>
            {(user?.role === 'admin' || user?.role === 'organizer') && (
              <button
                onClick={() => {
                  setActiveTab('organizers')
                  loadUsers()
                }}
                aria-current={activeTab === 'organizers' ? 'page' : undefined}
                className={adminTabClass(activeTab === 'organizers')}
              >
                <UsersIcon className="h-4 w-4" />
                Szervezők
              </button>
            )}
          </nav>
        </div>
      </div>

      <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-8 md:py-12">
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-10">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="border border-white/10 bg-white/[0.02] p-6">
                <p className="text-xs uppercase tracking-[0.14em] text-white/45">Összes esemény</p>
                <p className="mt-3 text-4xl font-light text-[#E0A458]">{stats.totalEvents}</p>
              </div>
              <div className="border border-white/10 bg-white/[0.02] p-6">
                <p className="text-xs uppercase tracking-[0.14em] text-white/45">Összes fájl</p>
                <p className="mt-3 text-4xl font-light text-[#E0A458]">{stats.totalImages}</p>
              </div>
              <div className="border border-white/10 bg-white/[0.02] p-6">
                <p className="text-xs uppercase tracking-[0.14em] text-white/45">Új események (30 nap)</p>
                <p className="mt-3 text-4xl font-light text-[#E0A458]">{stats.recentEvents}</p>
              </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
              <section className="border border-white/10 bg-white/[0.02] p-6 md:p-8">
                <h2 className="text-xl font-light text-white/90">Legutóbbi események</h2>
                {events.slice(0, 5).length === 0 ? (
                  <p className="py-8 text-sm text-white/50">Még nincsenek események.</p>
                ) : (
                  <div className="mt-4 divide-y divide-white/10">
                    {events.slice(0, 5).map((event) => (
                      <div key={event.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-medium text-white/85">{event.name}</h3>
                          <p className="mt-1 text-xs text-white/45">
                            {new Date(event.date).toLocaleDateString('hu-HU')} · {event.images.length} fájl
                          </p>
                        </div>
                        <button
                          onClick={() => handleEdit(event)}
                          className="shrink-0 border border-white/15 px-4 py-2 text-xs text-white/70 transition-colors hover:border-[#E0A458]/40 hover:text-[#E0A458]"
                        >
                          Szerkesztés
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="border border-white/10 bg-white/[0.02] p-6 md:p-8">
                <h2 className="text-xl font-light text-white/90">Gyors műveletek</h2>
                <div className="mt-4 space-y-3">
                  <button
                    onClick={() => {
                      setActiveTab('events')
                      loadUsers()
                    }}
                    className="w-full border border-white/10 px-4 py-3 text-left text-sm text-white/75 transition-colors hover:border-[#E0A458]/40 hover:text-white"
                  >
                    Új esemény létrehozása
                  </button>
                  {user?.role === 'admin' && (
                    <button
                      onClick={() => {
                        setActiveTab('messages')
                        loadMessages()
                      }}
                      className="block w-full border border-white/10 px-4 py-3 text-left text-sm text-white/75 transition-colors hover:border-[#E0A458]/40 hover:text-white"
                    >
                      Kapcsolati üzenetek{unreadMessages > 0 ? ` (${unreadMessages} új)` : ''}
                    </button>
                  )}
                  <Link
                    href="/galeria"
                    className="block w-full border border-white/10 px-4 py-3 text-sm text-white/75 transition-colors hover:border-[#E0A458]/40 hover:text-white"
                  >
                    Galéria megtekintése
                  </Link>
                </div>
              </section>
            </div>
          </div>
        )}

        {/* Events Tab */}
        {activeTab === 'events' && (
          <div className="space-y-8">
            {/* Create/Edit Form */}
            <div className="max-w-3xl border border-white/10 bg-white/[0.02] p-6 md:p-8">
              <h2 className="text-xl font-light text-white/90 mb-6">
                {editingEvent ? 'Esemény szerkesztése' : 'Új esemény létrehozása'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-3 rounded-xl">
                    {success}
                  </div>
                )}

                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-[#9CA3AF] mb-2">
                    Esemény neve *
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 bg-[#0b1016]/50 border border-white/10 text-[#f5f5f5] rounded-xl focus:ring-2 focus:ring-[#E0A458] focus:border-[#E0A458] transition-all outline-none"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-[#9CA3AF] mb-2">
                    Leírás (opcionális)
                  </label>
                  <textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 bg-[#0b1016]/50 border border-white/10 text-[#f5f5f5] rounded-xl focus:ring-2 focus:ring-[#E0A458] focus:border-[#E0A458] transition-all outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="date" className="block text-sm font-medium text-[#9CA3AF] mb-2">
                    Dátum
                  </label>
                  <input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-3 bg-[#0b1016]/50 border border-white/10 text-[#f5f5f5] rounded-xl focus:ring-2 focus:ring-[#E0A458] focus:border-[#E0A458] transition-all outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#9CA3AF] mb-2">
                    Szervezők
                  </label>
                  <div className="space-y-2 max-h-48 overflow-y-auto border border-white/10 rounded-xl p-4 bg-[#0b1016]/50">
                    {users.length === 0 ? (
                      <p className="text-sm text-[#6B7280]">Nincsenek elérhető felhasználók</p>
                    ) : (
                      users
                        .filter(u => u.role === 'organizer')
                        .map((u) => (
                          <label key={u.id} className="flex items-center gap-3 p-2 hover:bg-white/5 rounded-lg cursor-pointer">
                            <input
                              type="checkbox"
                              checked={formData.organizerIds.includes(u.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setFormData({ ...formData, organizerIds: [...formData.organizerIds, u.id] })
                                } else {
                                  setFormData({ ...formData, organizerIds: formData.organizerIds.filter(id => id !== u.id) })
                                }
                              }}
                              className="w-4 h-4 text-[#E0A458] border-white/30 rounded focus:ring-[#E0A458] bg-[#0b1016]"
                            />
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-gradient-to-r from-[#E0A458] to-[#C77B3F] rounded-full flex items-center justify-center text-white font-bold text-xs">
                                {u.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <span className="text-sm font-medium text-[#f5f5f5]">{u.name}</span>
                                <span className="text-xs text-[#9CA3AF] ml-2">{u.email}</span>
                              </div>
                            </div>
                          </label>
                        ))
                    )}
                  </div>
                  <p className="mt-2 text-xs text-[#6B7280]">
                    Csak szervező jogosultsággal rendelkező felhasználók jelennek meg
                  </p>
                </div>

                <div>
                  <label htmlFor="images" className="block text-sm font-medium text-[#9CA3AF] mb-2">
                    {editingEvent ? 'Új képek/videók hozzáadása (opcionális)' : 'Képek és videók feltöltése *'}
                  </label>
                  <input
                    id="images"
                    type="file"
                    multiple
                    accept="image/*,video/*"
                    onChange={(e) => setSelectedFiles(e.target.files)}
                    className="w-full px-4 py-3 bg-[#0b1016]/50 border border-white/10 text-[#f5f5f5] rounded-xl focus:ring-2 focus:ring-[#E0A458] focus:border-[#E0A458] transition-all file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-gradient-to-r file:from-[#E0A458] file:to-[#C77B3F] file:text-[#0b0f18] hover:file:from-[#EDB56B] hover:file:to-[#D48A4A]"
                    required={!editingEvent}
                  />
                  {selectedFiles && (
                    <p className="mt-2 text-sm text-[#9CA3AF]">
                      {selectedFiles.length} fájl kiválasztva
                    </p>
                  )}

                  {uploadProgress > 0 && (
                    <div className="mt-4 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-[#C77B3F]">
                          {uploadStatus || `Feltöltés: ${uploadProgress}%`}
                        </span>
                        <span className="text-xs text-[#9CA3AF]">Kérjük várjon...</span>
                      </div>
                      <div className="w-full bg-[#0b1016] rounded-full h-2 overflow-hidden border border-white/10">
                        <div
                          className="bg-gradient-to-r from-[#E0A458] to-[#C77B3F] h-full transition-all duration-300 ease-out"
                          style={{ width: `${uploadProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-[#E0A458] to-[#C77B3F] hover:from-[#EDB56B] hover:to-[#D48A4A] text-[#0b0f18] font-semibold py-3 px-4 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                  >
                    {loading ? (editingEvent ? 'Frissítés...' : 'Létrehozás...') : (editingEvent ? 'Esemény frissítése' : 'Esemény létrehozása')}
                  </button>
                  {editingEvent && (
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="px-6 bg-white/10 hover:bg-white/20 text-[#f5f5f5] font-semibold py-3 rounded-xl transition-all duration-200"
                    >
                      Mégse
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Events List */}
            <div className="border border-white/10 bg-white/[0.02] p-6 md:p-8">
              <h2 className="text-xl font-light text-white/90 mb-6">
                Meglévő események ({events.length})
              </h2>

              {events.length === 0 ? (
                <div className="text-center py-12">
                  <div className="flex justify-center mb-4">
                    <GalleryIcon className="w-16 h-16 text-[#C77B3F]" />
                  </div>
                  <p className="text-[#9CA3AF]">
                    Még nincsenek események. Hozz létre egyet!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {events.map((event) => (
                    <div key={event.id} className="border border-white/10 bg-white/[0.02] p-5 transition-colors hover:border-[#E0A458]/40 md:p-6">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-[#f5f5f5] mb-2">{event.name}</h3>
                          {event.description && (
                            <p className="text-[#9CA3AF] mb-2">{event.description}</p>
                          )}
                          <p className="text-sm text-[#9CA3AF] flex items-center gap-2">
                            <CalendarIcon className="w-4 h-4" />
                            {new Date(event.date).toLocaleDateString('hu-HU')} • 
                            <GalleryIcon className="w-4 h-4" />
                            {event.images.length} kép
                          </p>
                          {event.organizers && event.organizers.length > 0 && (
                            <div className="mt-2 flex items-center gap-2">
                              <UsersIcon className="w-4 h-4 text-[#9CA3AF]" />
                              <span className="text-sm text-[#9CA3AF]">Szervezők:</span>
                              <div className="flex flex-wrap gap-2">
                                {event.organizers.map((organizer) => (
                                  <span 
                                    key={organizer.user.id} 
                                    className="text-xs bg-[#E0A458]/20 text-[#C77B3F] px-2 py-1 rounded-full font-medium"
                                  >
                                    {organizer.user.name}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="flex shrink-0 gap-2">
                          <button
                            onClick={() => handleEdit(event)}
                            className="bg-gradient-to-r from-[#E0A458] to-[#C77B3F] hover:from-[#EDB56B] hover:to-[#D48A4A] text-[#0b0f18] px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-md hover:shadow-lg"
                          >
                            Szerkesztés
                          </button>
                          <button
                            onClick={() => handleDeleteEvent(event.id)}
                            className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-md hover:shadow-lg"
                          >
                            Törlés
                          </button>
                        </div>
                      </div>

                      {event.images.length > 0 && (
                        <div className="mt-4">
                          <p className="text-sm font-medium text-[#9CA3AF] mb-3">Fájlok:</p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                            {event.images.map((image) => (
                              <div key={image.id} className="relative group">
                                <div className="relative aspect-square rounded-xl overflow-hidden bg-[#0b1016] shadow-md group-hover:shadow-lg transition-shadow">
                                  {isVideoFile(image.filename) ? (
                                    <div className="w-full h-full bg-gradient-to-br from-[#E0A458] to-[#C77B3F] flex items-center justify-center">
                                      <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M8 5v14l11-7z"/>
                                      </svg>
                                    </div>
                                  ) : (
                                    <Image
                                      src={`${image.thumbPath || image.mediumPath || image.path}?t=${Date.now()}`}
                                      alt={image.filename}
                                      fill
                                      quality={100}
                                      className="object-cover"
                                      sizes="150px"
                                      unoptimized
                                    />
                                  )}
                                </div>
                                <button
                                  onClick={() => handleDeleteImage(event.id, image.id)}
                                  className="absolute top-1.5 right-1.5 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white p-1.5 rounded-lg text-xs opacity-0 group-hover:opacity-100 transition-all shadow-md"
                                  title="Fájl törlése"
                                >
                                  ✕
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="space-y-8">
            {/* Profile Info */}
            <div className="border border-white/10 bg-white/[0.02] p-6 md:p-8">
              <h2 className="text-xl font-light text-white/90 mb-6">
                Profil beállítások
              </h2>

              <div className="flex flex-col gap-5 border-b border-white/10 pb-8 mb-8 sm:flex-row sm:items-center">
                <div className="w-24 h-24 bg-gradient-to-r from-[#E0A458] to-[#C77B3F] rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-xl">
                  {user?.name?.charAt(0).toUpperCase() || 'A'}
                </div>
                <div>
                  <h3 className="text-xl font-light text-white/90">{user?.name}</h3>
                  <p className="text-[#9CA3AF]">{user?.email}</p>
                  <div className="mt-2">
                    {user?.emailVerified ? (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-500/20 text-green-400">
                        Email megerősítve
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-500/20 text-yellow-400">
                        Email nincs megerősítve
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <form onSubmit={handleProfileUpdate} className="max-w-2xl space-y-6">
                {error && (
                  <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-3 rounded-xl">
                    {success}
                  </div>
                )}

                <div>
                  <label htmlFor="profileName" className="block text-sm font-medium text-[#9CA3AF] mb-2">
                    Név
                  </label>
                  <input
                    id="profileName"
                    type="text"
                    value={profileData.name}
                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                    className="w-full px-4 py-3 bg-[#0b1016]/50 border border-white/10 text-[#f5f5f5] rounded-xl focus:ring-2 focus:ring-[#E0A458] focus:border-[#E0A458] transition-all outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="profileEmail" className="block text-sm font-medium text-[#9CA3AF] mb-2">
                    Email (nem módosítható)
                  </label>
                  <input
                    id="profileEmail"
                    type="email"
                    value={profileData.email}
                    disabled
                    className="w-full px-4 py-3 bg-[#0b1016]/50 border border-white/10 text-[#6B7280] rounded-xl cursor-not-allowed"
                  />
                </div>

                <div className="border-t border-white/10 pt-6">
                  <h3 className="text-lg font-semibold text-[#f5f5f5] mb-4">Jelszó módosítása</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="currentPassword" className="block text-sm font-medium text-[#9CA3AF] mb-2">
                        Jelenlegi jelszó
                      </label>
                      <input
                        id="currentPassword"
                        type="password"
                        value={profileData.currentPassword}
                        onChange={(e) => setProfileData({ ...profileData, currentPassword: e.target.value })}
                        className="w-full px-4 py-3 bg-[#0b1016]/50 border border-white/10 text-[#f5f5f5] rounded-xl focus:ring-2 focus:ring-[#E0A458] focus:border-[#E0A458] transition-all outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="newPassword" className="block text-sm font-medium text-[#9CA3AF] mb-2">
                        Új jelszó
                      </label>
                      <input
                        id="newPassword"
                        type="password"
                        value={profileData.newPassword}
                        onChange={(e) => setProfileData({ ...profileData, newPassword: e.target.value })}
                        className="w-full px-4 py-3 bg-[#0b1016]/50 border border-white/10 text-[#f5f5f5] rounded-xl focus:ring-2 focus:ring-[#E0A458] focus:border-[#E0A458] transition-all outline-none"
                        minLength={8}
                      />
                    </div>

                    <div>
                      <label htmlFor="confirmPassword" className="block text-sm font-medium text-[#9CA3AF] mb-2">
                        Új jelszó megerősítése
                      </label>
                      <input
                        id="confirmPassword"
                        type="password"
                        value={profileData.confirmPassword}
                        onChange={(e) => setProfileData({ ...profileData, confirmPassword: e.target.value })}
                        className="w-full px-4 py-3 bg-[#0b1016]/50 border border-white/10 text-[#f5f5f5] rounded-xl focus:ring-2 focus:ring-[#E0A458] focus:border-[#E0A458] transition-all outline-none"
                        minLength={8}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-[#E0A458] to-[#C77B3F] hover:from-[#EDB56B] hover:to-[#D48A4A] text-[#0b0f18] font-semibold py-3 px-4 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                >
                  {loading ? 'Mentés...' : 'Módosítások mentése'}
                </button>
              </form>
            </div>

            {/* Account Info */}
            <div className="border border-white/10 bg-white/[0.02] p-6 md:p-8">
              <h2 className="text-xl font-light text-white/90 mb-6">
                Fiók információk
              </h2>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between py-3 border-b border-white/10">
                  <span className="text-[#9CA3AF]">Fiók létrehozva:</span>
                  <span className="font-medium text-[#f5f5f5]">
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('hu-HU') : '-'}
                  </span>
                </div>
                <div className="flex justify-between py-3 border-b border-white/10">
                  <span className="text-[#9CA3AF]">Szerepkör:</span>
                  <span className="font-medium text-[#f5f5f5]">{user?.role === 'admin' ? 'Adminisztrátor' : user?.role === 'organizer' ? 'Szervező' : 'Felhasználó'}</span>
                </div>
                <div className="flex justify-between py-3">
                  <span className="text-[#9CA3AF]">Email státusz:</span>
                  <span className={`font-medium ${user?.emailVerified ? 'text-green-400' : 'text-yellow-400'}`}>
                    {user?.emailVerified ? 'Megerősítve' : 'Nincs megerősítve'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Messages Tab */}
        {activeTab === 'messages' && user?.role === 'admin' && (
          <div className="space-y-8">
            <div className="border border-white/10 bg-white/[0.02] p-6 md:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-light text-white/90">Kapcsolati üzenetek</h2>
                <button
                  onClick={loadMessages}
                  className="border border-white/15 px-4 py-2 text-xs text-white/70 transition-colors hover:border-[#E0A458]/40 hover:text-[#E0A458]"
                >
                  Frissítés
                </button>
              </div>

              {messages.length === 0 ? (
                <p className="py-8 text-center text-sm text-white/50">
                  Még nem érkezett üzenet a kapcsolatfelvételi űrlapról.
                </p>
              ) : (
                <div className="space-y-4">
                  {messages.map((message) => (
                    <article
                      key={message.id}
                      className={`border p-5 ${
                        message.read
                          ? 'border-white/10 bg-white/[0.02]'
                          : 'border-[#E0A458]/35 bg-[#E0A458]/[0.05]'
                      }`}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-medium text-white/90">{message.name}</h3>
                            {!message.read && (
                              <span className="rounded-full bg-[#E0A458] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0b1016]">
                                Új
                              </span>
                            )}
                            {message.subject && (
                              <span className="text-xs text-white/50">{message.subject}</span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-white/50">
                            {new Date(message.createdAt).toLocaleString('hu-HU', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })}
                            {' · '}
                            <a
                              href={`mailto:${message.email}`}
                              className="text-[#E0A458] underline underline-offset-2"
                            >
                              {message.email}
                            </a>
                          </p>
                        </div>
                        <div className="flex shrink-0 flex-wrap gap-2">
                          <a
                            href={`mailto:${message.email}?subject=${encodeURIComponent(
                              'Válasz: ' + (message.subject || 'Megkeresés')
                            )}`}
                            className="border border-white/15 px-3 py-2 text-xs text-white/75 transition-colors hover:border-[#E0A458]/40 hover:text-[#E0A458]"
                          >
                            Válasz e-mailben
                          </a>
                          <button
                            onClick={() => toggleMessageRead(message)}
                            className="border border-white/15 px-3 py-2 text-xs text-white/70 transition-colors hover:border-[#E0A458]/40 hover:text-[#E0A458]"
                          >
                            {message.read ? 'Olvasatlanként jelöl' : 'Olvasottként jelöl'}
                          </button>
                          <button
                            onClick={() => deleteMessage(message.id)}
                            className="border border-red-500/30 px-3 py-2 text-xs text-red-300 transition-colors hover:bg-red-500/10"
                          >
                            Törlés
                          </button>
                        </div>
                      </div>
                      <p className="mt-4 whitespace-pre-line break-words text-sm leading-relaxed text-white/75">
                        {message.message}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Organizers Tab */}
        {activeTab === 'organizers' && (
          <div className="space-y-8">
            <div className="border border-white/10 bg-white/[0.02] p-6 md:p-8">
              <h2 className="text-xl font-light text-white/90 mb-6">
                Szervezők kezelése
              </h2>
              
              <p className="text-[#9CA3AF] mb-6">
                Jelöld meg, hogy mely regisztrált felhasználók legyenek szervezők. A szervezők jogosultak események létrehozására és kezelésére.
              </p>

              <div className="space-y-4">
                {users.length === 0 ? (
                  <p className="text-center text-[#9CA3AF] py-8">Nincsenek regisztrált felhasználók</p>
                ) : (
                  users.filter(u => u.role !== 'admin').map((u) => (
                    <div 
                      key={u.id} 
                      className="flex flex-col gap-4 border border-white/10 bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-[#E0A458] to-[#C77B3F] rounded-full flex items-center justify-center text-white font-bold text-lg">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-semibold text-[#f5f5f5]">{u.name}</h3>
                          <p className="text-sm text-[#9CA3AF]">{u.email}</p>
                          {u.emailVerified ? (
                            <span className="text-xs text-green-400">Email megerősítve</span>
                          ) : (
                            <span className="text-xs text-yellow-400">Email nincs megerősítve</span>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-2">
                        {u.role === 'organizer' && (
                          <span className="text-xs bg-green-500/20 text-green-400 px-3 py-1 rounded-full font-medium">
                            Szervező
                          </span>
                        )}
                        {u.id === user?.id && (
                          <span className="text-xs bg-[#E0A458]/20 text-[#C77B3F] px-3 py-1 rounded-full font-medium">
                            Te vagy
                          </span>
                        )}
                        <button
                          onClick={() => toggleOrganizerRole(u.id, u.role || 'user')}
                          disabled={u.id === user?.id || u.role === 'admin' || (user?.role !== 'admin' && user?.role !== 'organizer')}
                          className={`px-4 py-2 rounded-lg font-medium transition-all ${
                            u.role === 'organizer'
                              ? 'bg-red-500 text-white hover:bg-red-600'
                              : 'bg-green-500 text-white hover:bg-green-600'
                          } disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                          {u.role === 'organizer' ? 'Jogosultság elvétele' : 'Szervező jogosultság adása'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}




