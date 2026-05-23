'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '../components/ui/Button';
import { CreateRoomModal } from '../components/home/CreateRoomModal';
import { useAuthStore } from '../store/authStore';
import Link from 'next/link';
import api from '../services/api';

export default function HomePage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { user, isAuthenticated, setUser } = useAuthStore();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
      setUser(null);
    } catch (error) {
      console.error('Logout failed', error);
    }
  };

  return (
    <main className="min-h-screen bg-neutral">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-primary-mid bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🌸</span>
            <h1 className="text-xl font-semibold tracking-tight">Sakura Planning</h1>
          </Link>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-text-secondary hidden md:block">
                  Olá, {user?.displayName}
                </span>
                <Button variant="ghost" size="sm" onClick={handleLogout}>Sair</Button>
              </div>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">Entrar</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Cadastrar</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-2xl px-6 py-24 text-center">
        <h2 className="text-4xl font-bold leading-tight text-text-primary md:text-5xl">
          Planejamento sereno para equipes ágeis
        </h2>
        <p className="mt-6 text-lg text-text-secondary">
          Reduza o ruído digital e foque no que importa. Estime tarefas de forma colaborativa em um ambiente calmo e intuitivo.
        </p>
        <div className="mt-10">
          <Button 
            size="lg" 
            className="h-14 w-full text-lg shadow-lg"
            onClick={() => setIsModalOpen(true)}
          >
            + Criar Sala
          </Button>
        </div>
      </section>

      {/* How it Works */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-5xl px-6">
          <h3 className="text-center text-3xl font-bold text-text-primary">Como funciona</h3>
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {[
              {
                step: '1',
                title: 'Crie uma sala',
                description: 'Inicie uma sessão e compartilhe o link com sua equipe.',
              },
              {
                step: '2',
                title: 'Vote nas tarefas',
                description: 'Cada membro escolhe sua carta em segredo.',
              },
              {
                step: '3',
                title: 'Revele e discuta',
                description: 'Abra os votos, discuta divergências e chegue a um consenso.',
              },
            ].map((item) => (
              <div key={item.step} className="card-style flex flex-col items-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-dark">
                  {item.step}
                </div>
                <h4 className="mt-6 text-xl font-semibold">{item.title}</h4>
                <p className="mt-3 text-text-secondary">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CreateRoomModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </main>
  );
}
