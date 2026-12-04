import type { ReactNode } from 'react'
import { Calendar, MapPin, Video, Globe, Clock, Users, Trash2, Edit, Eye, CircleX, RotateCcw, ChevronDown } from 'lucide-react'
import { Card, CardContent } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuTrigger,
} from './ui/dropdown-menu'
import { motion } from 'framer-motion'
import type { Event, Categoria, Local } from '@/app/page'
import { useAuth } from '@/context/AuthContext'
import { comBase } from '@/lib/caminho-base'

const MODALIDADE_LABEL: Record<Event['tipoEvento'], string> = {
   presencial: 'Presencial',
   online: 'Online',
   hibrido: 'Híbrido',
}

interface EventCardProps {
   event: Event
   categoria?: Categoria | null
   local?: Local | null
   onDelete: (id: string) => void
   onEdit: (event: Event) => void
   onClick: (event: Event) => void
   onStatusChange?: (id: string, next: 'publicado' | 'cancelado') => void
   index: number
   isOwner?: boolean
}

export function EventCard({
   event,
   categoria,
   local,
   onDelete,
   onEdit,
   onClick,
   onStatusChange,
   index,
   isOwner,
}: EventCardProps) {
   const { isAuthenticated, user, logout, isAdmin } = useAuth()
   const categoryStyle = event.categoria?.cor || 'bg-slate-600'
   const podeGerenciar = isAdmin || isOwner
   const temCapacidade = event.LocalCapacidade != null

   const formatDate = (dateString: string) => {
      const date = new Date(dateString)
      return date.toLocaleDateString('pt-BR', {
         day: 'numeric',
         month: 'short',
         year: 'numeric',
      })
   }

   const formatTime = (timeString: string | undefined) => {
      if (!timeString) {
         return ''
      }
      return timeString.substring(11, 16) // HH:MM
   }

   const STATUS_META: Record<string, { label: string; badge: string; acao?: { label: string; next: 'publicado' | 'cancelado'; destructive?: boolean; icon: ReactNode } }> = {
      publicado: {
         label: 'Publicado',
         badge: 'bg-green-600',
         acao: { label: 'Cancelar evento', next: 'cancelado', destructive: true, icon: <CircleX className="w-4 h-4" /> },
      },
      rascunho: {
         label: 'Pendente',
         badge: 'bg-yellow-600',
         acao: { label: 'Publicar evento', next: 'publicado', icon: <Globe className="w-4 h-4" /> },
      },
      cancelado: {
         label: 'Cancelado',
         badge: 'bg-red-600',
         acao: { label: 'Reativar evento', next: 'publicado', icon: <RotateCcw className="w-4 h-4" /> },
      },
   }

   const getTipoEventoIcon = (tipo: string) => {
      switch (tipo) {
         case 'online':
            return <Video className="w-4 h-4" />
         case 'hibrido':
            return <Globe className="w-4 h-4" />
         default:
            return <MapPin className="w-4 h-4" />
      }
   }

   return (
      <motion.div
         initial={{ opacity: 0, y: 20 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ duration: 0.4, delay: index * 0.1 }}
         whileHover={{ y: -4 }}
         className="h-full"
      >
         <Card className="group overflow-hidden h-full flex flex-col transition-all duration-300 hover:shadow-xl border border-border bg-card">
            {/* Image Section */}
            <div className="relative h-52 overflow-hidden bg-muted">
               {event.imagemCapa ? (
                  <>
                     <motion.img
                        src={event.imagemCapa}
                        alt={event.titulo}
                        className="w-full h-full object-cover"
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.4 }}
                     />
                     <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  </>
               ) : (
                  <>
                     <motion.img
                        src={comBase('/evento_sem_imagem.png')}
                        alt="Imagem não disponível"
                        className="w-full h-full object-cover"
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.4 }}
                     />
                     <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  </>
               )}

               {/* Category and Status Badges */}
               <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
                  {event.categoria && (
                     <Badge className={`${categoryStyle} text-white border-0 shadow-md`}>{event.categoria.nome}</Badge>
                  )}
                  {isAdmin ? (
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                           <Badge
                              className={`${STATUS_META[event.status]?.badge ?? 'bg-gray-600'} text-white border-0 shadow-md cursor-pointer hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 outline-none`}
                              aria-label={`Alterar status do evento. Status atual: ${STATUS_META[event.status]?.label ?? event.status}`}
                           >
                              {STATUS_META[event.status]?.label ?? event.status}
                              <ChevronDown className="w-3 h-3 opacity-80" />
                           </Badge>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="min-w-44">
                           {STATUS_META[event.status]?.acao && (
                              <DropdownMenuItem
                                 variant={STATUS_META[event.status].acao!.destructive ? 'destructive' : 'default'}
                                 onClick={() => onStatusChange?.(event.id, STATUS_META[event.status].acao!.next)}
                              >
                                 {STATUS_META[event.status].acao!.icon}
                                 {STATUS_META[event.status].acao!.label}
                              </DropdownMenuItem>
                           )}
                        </DropdownMenuContent>
                     </DropdownMenu>
                  ) : (
                     isOwner && (
                        <Badge className={`${STATUS_META[event.status]?.badge ?? 'bg-gray-600'} text-white border-0 shadow-md`}>
                           {STATUS_META[event.status]?.label ?? event.status}
                        </Badge>
                     )
                  )}
               </div>

               {/* Date Badge */}
               <div className="absolute top-3 left-3 bg-white dark:bg-slate-800 rounded-lg px-3 py-2 shadow-md">
                  <div className="text-center">
                     <div className="text-xs text-muted-foreground uppercase tracking-wide">
                        {new Date(event.dataInicio).toLocaleDateString('pt-BR', { month: 'short' })}
                     </div>
                     <div className="mt-0.5">
                        {new Date(event.dataInicio).toLocaleDateString('pt-BR', { day: 'numeric' })}
                     </div>
                  </div>
               </div>
            </div>

            <CardContent className="flex-1 flex flex-col">
               <h3 className="mb-2 line-clamp-2 text-lg font-semibold">{event.titulo}</h3>
               <p className="text-muted-foreground mb-6 line-clamp-2 flex-1 text-sm">{event.descricao}</p>

               {/* Info Section */}
               <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3 text-sm">
                     <div className="p-2 rounded-md bg-muted">
                        <Clock className="w-4 h-4 text-foreground/70" />
                     </div>
                     <div>
                        <p className="text-xs text-muted-foreground">Horário</p>
                        <p className="text-foreground">
                           {formatTime(event.horarioAbertura)} - {formatTime(event.horarioEncerramento)}
                        </p>
                     </div>
                  </div>

                  <div className={`flex items-center gap-3 text-sm ${temCapacidade ? '' : 'invisible'}`}>
                     <div className="p-2 rounded-md bg-muted">
                        <Users className="w-4 h-4 text-foreground/70" />
                     </div>
                     <div>
                        <p className="text-xs text-muted-foreground">
                           {event.tipoEvento === 'online' ? 'Capacidade de participantes' : 'Capacidade do Local'}
                        </p>
                        <p className="text-foreground">{event.LocalCapacidade ?? '-'} pessoas</p>
                     </div>
                  </div>

                  <div className="flex items-center gap-3 text-sm">
                     <div className="p-2 rounded-md bg-muted">{getTipoEventoIcon(event.tipoEvento)}</div>
                     <div className="flex-1 min-w-0">
                        <p className="text-xs text-muted-foreground">
                           {event.tipoEvento === 'presencial' ? 'Local' : 'Modalidade'}
                        </p>
                        <p className="text-foreground truncate">
                           {event.tipoEvento === 'online'
                              ? MODALIDADE_LABEL.online
                              : event.tipoEvento === 'hibrido'
                                ? event.LocalNome
                                   ? `${MODALIDADE_LABEL.hibrido} - ${event.LocalNome}`
                                   : MODALIDADE_LABEL.hibrido
                                : event.LocalNome
                                  ? `${event.LocalNome} - ${event.LocalCidade}, ${event.LocalEstado}`
                                  : 'Local não especificado'}
                        </p>
                     </div>
                  </div>
               </div>

               {/* Action Buttons — todos na mesma linha */}
               <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1 min-w-0" onClick={() => onClick(event)}>
                     <Eye className="w-4 h-4 mr-2 shrink-0" />
                     <span className="truncate">Ver detalhes</span>
                  </Button>
                  {(isAdmin || isOwner) && (
                     <>
                        <Button variant="outline" size="sm" onClick={() => onEdit(event)}>
                           <Edit className="w-4 h-4 mr-2" />
                           Editar
                        </Button>
                        <Button
                           variant="destructive"
                           size="sm"
                           className="hover:bg-destructive/10 hover:text-destructive"
                           onClick={() => onDelete(event.id)}
                        >
                           <Trash2 className="w-4 h-4" />
                        </Button>
                     </>
                  )}
               </div>
            </CardContent>
         </Card>
      </motion.div>
   )
}
