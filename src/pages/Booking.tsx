import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { api, getErrorMessage } from '../lib/api';
import { formatDateTime, formatPrice, todayISO } from '../lib/format';
import { Button, ErrorText, Input, PageTitle } from '../components/ui';

interface Service {
  id: string;
  name: string;
  price: string;
  durationMin: number;
}

interface Barber {
  id: string;
  name: string;
  photoUrl: string | null;
}

interface Slot {
  time: string;
  startsAt: string;
}

const Section = styled.section`
  margin-top: 32px;
`;

const StepTitle = styled.h2`
  font-size: 1.125rem;
  margin-bottom: 12px;
`;

const Options = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
`;

const OptionCard = styled.button<{ $selected: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 16px;
  text-align: left;
  cursor: pointer;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  border: 1px solid
    ${({ theme, $selected }) =>
      $selected ? theme.colors.primary : theme.colors.border};
  border-radius: 12px;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const OptionInfo = styled.span`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.muted};
`;

const DateInput = styled(Input)`
  width: auto;
  color-scheme: dark;
`;

const Slots = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
`;

const SlotButton = styled.button<{ $selected: boolean }>`
  padding: 8px 16px;
  cursor: pointer;
  border-radius: ${({ theme }) => theme.radius};
  border: 1px solid
    ${({ theme, $selected }) =>
      $selected ? theme.colors.primary : theme.colors.border};
  background: ${({ theme, $selected }) =>
    $selected ? theme.colors.primary : 'transparent'};
  color: ${({ theme, $selected }) =>
    $selected ? theme.colors.background : theme.colors.text};

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const Hint = styled.p`
  margin-top: 16px;
  color: ${({ theme }) => theme.colors.muted};
`;

const Summary = styled.div`
  margin-top: 32px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
`;

const ConfirmButton = styled(Button)`
  max-width: 240px;
  margin-top: 8px;
`;

export function Booking() {
  const navigate = useNavigate();
  const [services, setServices] = useState<Service[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [serviceId, setServiceId] = useState('');
  const [barberId, setBarberId] = useState('');
  const [date, setDate] = useState(todayISO());
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [loadingData, setLoadingData] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get<Service[]>('/services'),
      api.get<Barber[]>('/barbers'),
    ])
      .then(([servicesResponse, barbersResponse]) => {
        setServices(servicesResponse.data);
        setBarbers(barbersResponse.data);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoadingData(false));
  }, []);

  useEffect(() => {
    if (!serviceId || !barberId || !date) return;

    let active = true;
    setLoadingSlots(true);
    setSlots([]);

    api
      .get<Slot[]>('/availability', { params: { barberId, serviceId, date } })
      .then((response) => {
        if (active) setSlots(response.data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });

    return () => {
      active = false;
    };
  }, [serviceId, barberId, date, refreshKey]);

  function chooseService(id: string) {
    setServiceId(id);
    setSelectedSlot('');
    setError('');
  }

  function chooseBarber(id: string) {
    setBarberId(id);
    setSelectedSlot('');
    setError('');
  }

  function chooseDate(value: string) {
    setDate(value);
    setSelectedSlot('');
    setError('');
  }

  async function handleConfirm() {
    setError('');
    setSubmitting(true);

    try {
      await api.post('/appointments', {
        barberId,
        serviceId,
        startsAt: selectedSlot,
      });
      navigate('/meus-agendamentos');
    } catch (err) {
      setError(getErrorMessage(err));
      setSelectedSlot('');
      setRefreshKey((key) => key + 1);
    } finally {
      setSubmitting(false);
    }
  }

  const service = services.find((item) => item.id === serviceId);
  const barber = barbers.find((item) => item.id === barberId);
  const ready = serviceId && barberId && date;

  if (loadingData) return <Hint>Carregando...</Hint>;

  return (
    <>
      <PageTitle>Agendar horário</PageTitle>

      <Section>
        <StepTitle>1. Escolha o serviço</StepTitle>
        <Options>
          {services.map((item) => (
            <OptionCard
              key={item.id}
              type="button"
              $selected={item.id === serviceId}
              onClick={() => chooseService(item.id)}
            >
              <strong>{item.name}</strong>
              <OptionInfo>
                {formatPrice(item.price)} · {item.durationMin} min
              </OptionInfo>
            </OptionCard>
          ))}
        </Options>
      </Section>

      <Section>
        <StepTitle>2. Escolha o barbeiro</StepTitle>
        <Options>
          {barbers.map((item) => (
            <OptionCard
              key={item.id}
              type="button"
              $selected={item.id === barberId}
              onClick={() => chooseBarber(item.id)}
            >
              <strong>{item.name}</strong>
            </OptionCard>
          ))}
        </Options>
      </Section>

      <Section>
        <StepTitle>3. Escolha o dia e o horário</StepTitle>
        <DateInput
          type="date"
          min={todayISO()}
          value={date}
          onChange={(e) => chooseDate(e.target.value)}
        />

        {!ready && (
          <Hint>Escolha o serviço e o barbeiro para ver os horários.</Hint>
        )}
        {ready && loadingSlots && <Hint>Buscando horários...</Hint>}
        {ready && !loadingSlots && slots.length === 0 && (
          <Hint>Nenhum horário disponível neste dia.</Hint>
        )}

        <Slots>
          {slots.map((slot) => (
            <SlotButton
              key={slot.startsAt}
              type="button"
              $selected={slot.startsAt === selectedSlot}
              onClick={() => setSelectedSlot(slot.startsAt)}
            >
              {slot.time}
            </SlotButton>
          ))}
        </Slots>
      </Section>

      {error && (
        <Section>
          <ErrorText>{error}</ErrorText>
        </Section>
      )}

      {selectedSlot && service && barber && (
        <Summary>
          <StepTitle>Resumo</StepTitle>
          <span>Serviço: {service.name}</span>
          <span>Barbeiro: {barber.name}</span>
          <span>Quando: {formatDateTime(selectedSlot)}</span>
          <span>Valor: {formatPrice(service.price)}</span>

          <ConfirmButton
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
          >
            {submitting ? 'Agendando...' : 'Confirmar agendamento'}
          </ConfirmButton>
        </Summary>
      )}
    </>
  );
}
