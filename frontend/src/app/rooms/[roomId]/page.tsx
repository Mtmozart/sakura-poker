'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useRoom } from '../../../hooks/useRoom';
import { useAuthStore } from '../../../store/authStore';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Avatar } from '../../../components/ui/Avatar';
import { Input } from '../../../components/ui/Input';
import { cn } from '../../../utils/cn';
import { Timer, Link as LinkIcon, Users, Check, ExternalLink, LogIn } from 'lucide-react';

export default function RoomPage() {
  const { roomId } = useParams();
  const { isAuthenticated, user } = useAuthStore();
  const [guestName, setGuestName] = useState('');
  const [hasJoined, setHasJoined] = useState(false);
  
  const { room, participants, votes, revealed, error, castVote, revealVotes } = useRoom(
    roomId as string, 
    guestName || undefined,
    isAuthenticated || hasJoined
  );

  const fibonacci = ['1', '2', '3', '5', '8', '13', '21', '?', '☕'];

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    alert('Link copiado!');
  };

  const handleJoinAsGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (guestName.trim()) {
      setHasJoined(true);
      // The socket will automatically re-emit join-room if we add logic to useRoom
      // or we can just rely on the fact that useRoom is already running.
      // But we need a way to pass the guest name to useRoom.
    }
  };

  // If user is not authenticated and hasn't picked a name yet, show name prompt
  if (!isAuthenticated && !hasJoined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral px-6">
        <Card className="w-full max-w-md shadow-xl text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-dark mx-auto mb-6">
            <LogIn size={32} />
          </div>
          <h2 className="text-2xl font-bold">Entre na Sala</h2>
          <p className="mt-2 text-text-secondary">Diga-nos como você deseja ser chamado.</p>
          
          <form onSubmit={handleJoinAsGuest} className="mt-8 space-y-6">
            <Input 
              label="Seu Nome"
              placeholder="Ex: João Silva"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              required
              autoFocus
            />
            <Button type="submit" fullWidth>Entrar na Sala →</Button>
          </form>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col h-screen items-center justify-center bg-neutral px-6 text-center">
        <span className="text-6xl mb-6">🌸</span>
        <h2 className="text-2xl font-bold text-text-primary mb-2">Ops! Algo deu errado.</h2>
        <p className="text-text-secondary mb-8">{error}</p>
        <Button onClick={() => window.location.href = '/'}>Voltar para a Home</Button>
      </div>
    );
  }

  if (!room) return <div className="flex h-screen items-center justify-center">🌸 Carregando sala...</div>;

  return (
    <div className="min-h-screen bg-neutral pb-12">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-primary-mid bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex flex-col">
            <h1 className="text-xl font-bold text-text-primary flex items-center gap-2">
              {room.name}
              <Badge variant="primary" className="ml-2">
                <div className="h-2 w-2 rounded-full bg-green-500 mr-2 animate-pulse" />
                {participants.length} Online
              </Badge>
            </h1>
            <p className="text-sm text-text-secondary flex items-center gap-1">
              <Timer size={14} /> 60m Session
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" size="sm" className="hidden md:flex" onClick={handleCopyLink}>
              <LinkIcon size={16} className="mr-2" />
              Copiar Link
            </Button>
            <Button variant="outlined" size="sm" className="text-error border-error hover:bg-red-50">
              Encerrar Sessão
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto mt-8 flex max-w-7xl flex-col gap-8 px-6 lg:flex-row">
        {/* Main Content */}
        <div className="flex-1 space-y-8">
          {/* Task Card */}
          <Card className="border-l-4 border-l-primary-dark">
            <div className="flex gap-2 mb-4">
              <Badge>#US-1024</Badge>
              <Badge>Frontend</Badge>
              <Badge variant="primary">High Priority</Badge>
            </div>
            <h2 className="text-2xl font-bold">{room.task?.title || 'Defina uma tarefa para começar'}</h2>
            <p className="mt-2 text-text-secondary">
              {room.task?.description || 'O host pode atualizar a tarefa atual clicando no botão de configurações.'}
            </p>
            <a href="#" className="mt-4 inline-flex items-center text-sm font-medium text-primary-dark hover:underline">
              View in Jira <ExternalLink size={14} className="ml-1" />
            </a>
          </Card>

          {/* Voting Cards */}
          <div className="space-y-6">
            <h3 className="text-center text-lg font-medium text-text-secondary">Choose your estimate</h3>
            <div className="grid grid-cols-3 gap-4 sm:grid-cols-5 md:grid-cols-9">
              {fibonacci.map((val) => (
                <button
                  key={val}
                  onClick={() => castVote(val)}
                  className={cn(
                    "flex aspect-[3/4] items-center justify-center rounded-xl border-2 transition-all hover:scale-105 active:scale-95 text-2xl font-bold",
                    "bg-white border-primary-mid text-primary-dark hover:bg-primary-light"
                  )}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Participants Panel */}
        <aside className="w-full lg:w-80">
          <Card className="sticky top-24">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Users size={20} /> Participantes
              </h3>
            </div>
            
            <div className="space-y-4">
              {participants.map((p: any) => (
                <div key={p.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar fallback={p.displayName} />
                    <span className="font-medium">{p.displayName} {p.isHost && '👑'}</span>
                  </div>
                  <div className="flex items-center">
                    {votes[p.id] ? (
                      <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-dark font-bold">
                        {revealed ? votes[p.id] : <Check size={16} />}
                      </div>
                    ) : (
                      <div className="h-2 w-2 rounded-full bg-text-disabled" />
                    )}
                  </div>
                </div>
              ))}
            </div>

            <Button 
              className="mt-8" 
              fullWidth 
              onClick={revealVotes}
              disabled={revealed}
            >
              Revelar Cartas
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  );
}
