import { useCallback, useEffect, useState } from 'react';
import styled from 'styled-components';
import { api, getErrorMessage } from '../lib/api';
import { formatDateTime, formatPrice } from '../lib/format';
import { ErrorText, PageTitle } from '../components/ui';

type Status = 'PENDING' | 'CONFIRMED' | 'CANCELED' | 'COMPLETED';

interface Appointment {
  id: string;
  startsAt: string;
  status: Status;
  service: { name: string; price: string };
  barber: { name: string };
}

const statusInfo: Record<Status, { label: string; color: string }> = {
  PENDING: { label: 'Pendente', color: '#fbbf24' },
  CONFIRMED: { label: 'Confirmado', color: '#4ade80' },
  CANCELED: { label: 'Cancelado', color: '#f87171' },
  COMPLETED: { label: 'Concluído', color: '#a1a1aa' },
};

const List = styled.ul`
  list-style: none;
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Item = styled.li`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  padding: 16px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
`;

const Info = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Muted = styled.span`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.muted};
`;

const Badge = styled.span<{ $color: string }>`
  align-self: flex-start;
  padding: 2px 10px;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 999px;
  color: ${({ $color }) => $color};
  border: 1px solid ${({ $color }) => $color};
`;

const CancelButton = styled.button`
  padding: 6px 14px;
  cursor: pointer;
  border-radius: ${({ theme }) => theme.radius};
  border: 1px solid ${({ theme }) => theme.colors.danger};
  background: transparent;
  color: ${({ theme }) => theme.colors.danger};

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.danger};
    color: ${({ theme }) => theme.colors.background};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const Empty = styled.p`
  margin-top: 24px;
  color: ${({ theme }) => theme.colors.muted};
`;

export function MyAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelingId, setCancelingId] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<Appointment[]>('/appointments/me');
      setAppointments(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCancel(id: string) {
    if (!window.confirm('Deseja cancelar este agendamento?')) return;

    setError('');
    setCancelingId(id);

    try {
      await api.patch(`/appointments/${id}/cancel`);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCancelingId('');
    }
  }

  if (loading) return <Empty>Carregando...</Empty>;

  return (
    <>
      <PageTitle>Meus agendamentos</PageTitle>

      {error && <ErrorText>{error}</ErrorText>}

      {appointments.length === 0 && (
        <Empty>Você ainda não tem agendamentos.</Empty>
      )}

      <List>
        {appointments.map((item) => {
          const info = statusInfo[item.status];
          const canCancel =
            item.status === 'PENDING' || item.status === 'CONFIRMED';

          return (
            <Item key={item.id}>
              <Info>
                <strong>{item.service.name}</strong>
                <Muted>{formatDateTime(item.startsAt)}</Muted>
                <Muted>
                  com {item.barber.name} · {formatPrice(item.service.price)}
                </Muted>
                <Badge $color={info.color}>{info.label}</Badge>
              </Info>

              {canCancel && (
                <CancelButton
                  onClick={() => handleCancel(item.id)}
                  disabled={cancelingId === item.id}
                >
                  {cancelingId === item.id ? 'Cancelando...' : 'Cancelar'}
                </CancelButton>
              )}
            </Item>
          );
        })}
      </List>
    </>
  );
}
