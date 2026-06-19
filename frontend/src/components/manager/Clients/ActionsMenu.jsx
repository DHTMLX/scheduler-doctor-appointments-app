import { useState, useRef, useEffect } from 'react';
import { FiEdit2 } from 'react-icons/fi';
import { TbTrash } from 'react-icons/tb';
import Modal from '../../common/Modal';
import { toast, ToastContainer } from 'react-toastify';

function ActionsMenu({ onEdit, onDelete, clientId }) {
  const [open, setOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const menuRef = useRef();

  useEffect(() => {
    const handler = e => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <>
      <button
        onClick={() => setOpen(prev => !prev)}
        className="rounded-lg px-2 py-1 text-xl transition-colors duration-200 hover:bg-[var(--color-base-200)]"
      >
        ⋮
      </button>
      <div className="absolute right-[10%]" ref={menuRef}>
        {open && (
          <div className="absolute right-0 z-10 mt-2 w-32 rounded-md border bg-[var(--color-base-component)] shadow-lg">
            <button
              onClick={() => {
                onEdit();
                setOpen(false);
              }}
              className="flex w-full items-center gap-1 px-4 py-2 text-left hover:bg-[var(--color-base-component-hover)]"
            >
              Edit
              <FiEdit2 />
            </button>
            <button
              onClick={() => {
                setOpen(false);
                setIsDeleteModalOpen(true);
              }}
              disabled={clientId === 1}
              className={`flex w-full items-center gap-1 px-4 py-2 text-left text-[color:var(--color-error)] hover:bg-[var(--color-base-component-hover)] ${clientId === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Delete
              <TbTrash size={18} />
            </button>
          </div>
        )}

        <Modal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
        >
          <div className="flex w-96 flex-col items-center gap-4 max-sm:w-auto">
            <p>Are you sure you want to delete this client?</p>
            <p>
              Deleting this client will remove all future appointments. Past
              appointments will stay in the history, but will be linked to
              “Deleted Client”.
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="rounded-md bg-[var(--color-base-300)] px-4 py-2 transition-colors duration-200 ease-in-out hover:bg-[var(--color-base-300-hover)]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (clientId === 1) {
                    toast.error('Demo client cannot be deleted.');
                    return;
                  }
                  onDelete();
                  setIsDeleteModalOpen(false);
                }}
                className="rounded-md bg-[var(--color-error)] px-4 py-2 text-white transition-colors duration-200 ease-in-out hover:bg-[var(--color-error-hover)]"
              >
                Delete
              </button>
            </div>
          </div>

          <ToastContainer />
        </Modal>
      </div>
    </>
  );
}

export default ActionsMenu;
