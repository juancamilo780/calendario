import { useToast } from '../ui/toastStore';

export default function Toast() {
  const { items } = useToast();
  return (
    <div className='toast-container'>
      {items.map((t) => (
        <div key={t.id} className='toast'>
          {t.text}
        </div>
      ))}
    </div>
  );
}
