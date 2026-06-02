import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { Button, Input } from '../../../shared/ui';
import { useAddSet } from '../model/useAddSet';

interface AddSetFormProps {
  exerciseId: string;
  editSet?: {
    weight: number;
    reps: number;
  } | null;
  onEditApplied?: () => void;
}

export const AddSetForm = ({ exerciseId, editSet, onEditApplied }: AddSetFormProps) => {
  const { addSet } = useAddSet();
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');

  useEffect(() => {
    if (!editSet) return;
    setWeight(editSet.weight.toString());
    setReps(editSet.reps.toString());
  }, [editSet]);

  const handleAddSet = () => {
    if (!weight || !reps) return;

    addSet(exerciseId, parseFloat(weight.replace(',', '.')), parseInt(reps));
    setWeight('');
    setReps('');
    onEditApplied?.();
  };

  const isValid =
    weight &&
    reps &&
    parseFloat(weight.replace(',', '.')) > 0 &&
    parseInt(reps) > 0;

  return (
    <div className="flex gap-2">
      <Input
        type="number"
        placeholder="Вес"
        value={weight}
        onChange={(e) => setWeight(e.target.value)}
        className="flex-1"
        min="0"
        step="0.1"
        inputMode="decimal"
      />
      <Input
        type="number"
        placeholder="Повторы"
        value={reps}
        onChange={(e) => setReps(e.target.value)}
        className="flex-1"
        min="1"
        step="1"
      />
      <Button
        variant="primary"
        icon={<Plus size={20} />}
        onClick={handleAddSet}
        disabled={!isValid}
      >
        Добавить
      </Button>
    </div>
  );
};
