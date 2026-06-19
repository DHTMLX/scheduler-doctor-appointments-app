import { useEffect, useRef } from 'react';
import { IoCloseOutline } from 'react-icons/io5';

const Modal = function ({ isOpen, onClose, children }) {
  const modalRef = useRef(null);

  useEffect(() => {
    const handler = e => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  if (!isOpen) return null;

  return (
    isOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 leading-normal">
        <div
          ref={modalRef}
          className="relative max-h-[90vh] w-auto max-w-[90vw] overflow-y-auto rounded-lg bg-[var(--color-base-component)] p-6 shadow-lg"
        >
          <button onClick={onClose} className="absolute right-2 top-2">
            <IoCloseOutline size={30} />
          </button>
          <div className="mt-5">{children}</div>
        </div>
      </div>
    )
  );
};

export default Modal;
