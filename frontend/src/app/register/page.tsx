'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import api from '../../services/api';
import Link from 'next/link';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await api.post('/auth/register', { email, password, displayName });
      router.push('/login');
    } catch (error) {
      console.error('Registration failed', error);
      alert('Falha ao cadastrar. Verifique os dados.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral px-6">
      <Card className="w-full max-w-md shadow-xl">
        <div className="text-center mb-8">
          <span className="text-4xl">🌸</span>
          <h2 className="text-3xl font-bold mt-4">Criar Conta</h2>
          <p className="text-text-secondary mt-2">Junte-se ao Sakura Planning.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input 
            label="Nome de Exibição"
            placeholder="Como deseja ser chamado?"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />
          <Input 
            label="E-mail"
            type="email"
            placeholder="seu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input 
            label="Senha"
            type="password"
            placeholder="Mínimo 6 caracteres"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />

          <Button type="submit" fullWidth isLoading={isLoading}>
            Cadastrar
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-text-secondary">
          Já tem uma conta?{' '}
          <Link href="/login" className="font-semibold text-primary-dark hover:underline">
            Faça Login
          </Link>
        </p>
      </Card>
    </div>
  );
}
