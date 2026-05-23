'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { X, LogIn } from 'lucide-react';
import api from '../../services/api';

interface CreateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateRoomModal({ isOpen, onClose }: CreateRoomModalProps) {
  const [roomName, setRoomName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      // In a real app, we'd check if user is logged in
      // For this prototype, I'll simulate a login or handle it via error
      const response = await api.post('/rooms', { name: roomName });
      const roomId = response.data.data.id;
      
      router.push(`/rooms/${roomId}`);
    } catch (error) {
      console.error('Failed to create room', error);
      alert('Por favor, faça login para criar uma sala.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-6">
      <Card className="relative w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-300">
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 text-text-secondary hover:text-text-primary"
        >
          <X size={20} />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-dark mb-6">
            <LogIn size={32} />
          </div>
          <h3 className="text-2xl font-bold">Nova Sala</h3>
          <p className="mt-2 text-text-secondary">Crie um espaço sereno para colaboração.</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <Input 
            label="Nome da Sala"
            placeholder="Ex: Sprint Planning 24"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            required
            autoFocus
          />

          <div className="flex gap-3">
            <Button type="button" variant="ghost" className="flex-1" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" className="flex-1" isLoading={isLoading}>
              Criar e Entrar →
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
