import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function AlertBanner({ type = 'error', message, className = '' }) {
  const isSuccess = type === 'success';

  return (
    <AnimatePresence mode="wait">
      {message && (
        <motion.div
          key={message}
          role={isSuccess ? 'status' : 'alert'}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm font-medium ${
            isSuccess
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          } ${className}`}
        >
          {isSuccess ? (
            <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-rose-600" />
          )}
          <span>{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
