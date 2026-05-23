import { useState, useEffect } from 'react';
import { useSocket } from './useSocket';
import api from '../services/api';

export function useRoom(roomId: string, displayName?: string, enabled: boolean = true) {
  const socket = useSocket(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:8080');
  const [room, setRoom] = useState<any>(null);
  const [participants, setParticipants] = useState<any[]>([]);
  const [votes, setVotes] = useState<Record<string, any>>({});
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initial fetch via REST to avoid waiting for WebSocket
  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const response = await api.get(`/rooms/${roomId}`);
        const data = response.data.data;
        setRoom(data);
        setParticipants(data.participants || []);
        setVotes(data.votes || {});
        setRevealed(data.revealed || false);
      } catch (err: any) {
        console.error('REST fetch error:', err);
        setError(err.response?.data?.message || 'Sala não encontrada');
      }
    };

    if (roomId && enabled) fetchRoom();
  }, [roomId, enabled]);

  useEffect(() => {
    if (!socket || !room || !enabled) return;

    socket.emit('join-room', { roomId, displayName });

    socket.on('room-updated', (data) => {
      setParticipants(data.participants);
      setVotes(data.votes);
      setRevealed(data.revealed);
      setRoom((prev: any) => ({ ...prev, ...data }));
      setError(null);
    });

    socket.on('error', (err) => {
      console.error('Socket error:', err);
      setError(err.message || 'Ocorreu um erro na sala');
    });

    socket.on('vote-cast', ({ userId }) => {
      setVotes((prev) => ({ ...prev, [userId]: true }));
    });

    socket.on('votes-revealed', ({ votes }) => {
      setVotes(votes);
      setRevealed(true);
    });

    socket.on('participant-join', ({ user }) => {
      setParticipants((prev) => [...prev, user]);
    });

    return () => {
      socket.off('room-updated');
      socket.off('vote-cast');
      socket.off('votes-revealed');
      socket.off('participant-join');
    };
  }, [socket, roomId]);

  const castVote = (value: string) => {
    socket?.emit('cast-vote', { roomId, value });
  };

  const revealVotes = () => {
    socket?.emit('reveal-votes', { roomId });
  };

  return { room, participants, votes, revealed, error, castVote, revealVotes };
}
