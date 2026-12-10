import { Spinner } from '@/components/ui/spinner';

/** Aparece enquanto uma página da área pública está carregando. */
export default function Loading() {
  return (
    <div className="mx-auto flex min-h-[50vh] w-full max-w-[94rem] items-center justify-center px-5">
      <Spinner size={30} label="Carregando a página" className="text-brand" />
    </div>
  );
}
