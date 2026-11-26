"use client";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <h2 className="text-xl font-bold mb-4">Что-то пошло не так</h2>
      <p className="text-red-500 font-mono text-sm mb-4 max-w-2xl text-center bg-red-50 p-4 rounded">
        {error.message}
      </p>
      <button onClick={() => reset()} className="px-4 py-2 bg-black text-white rounded">
        Попробовать снова
      </button>
    </div>
  );
}