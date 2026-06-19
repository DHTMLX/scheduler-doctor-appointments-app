import { useEffect, useState } from 'react';
import {
  createClient,
  deleteClient,
  fetchClients,
  updateClient,
} from '../../../features/clientSlice';
import { useDispatch, useSelector } from 'react-redux';
import { useDebounce } from '../../../hooks/useDebounce';
import SearchBar from './SearchBar';
import Pagination from './Pagination';
import ActionsMenu from './ActionsMenu';
import ClientModal from './ClientModal';
import { toast, ToastContainer } from 'react-toastify';

const Clients = function () {
  const [query, setQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('edit');
  const [selectedClient, setSelectedClient] = useState(null);
  const debouncedSearchValue = useDebounce(query, 800);

  const dispatch = useDispatch();
  const { clients, page, page_size, total, loading, error } = useSelector(
    state => state.clients
  );
  useEffect(() => {
    dispatch(fetchClients({ page, page_size, query: debouncedSearchValue }));
  }, [dispatch, debouncedSearchValue, page, page_size]);

  const handleSearchChange = e => {
    setQuery(e.target.value);
  };

  const handlePageChange = newPage => {
    dispatch(fetchClients({ query, page_size, page: newPage }));
  };

  const handleSave = async (client, clientData, resetFormValues) => {
    if (client) {
      const res = await dispatch(updateClient({ id: client.id, clientData }));

      if (res.payload && res.payload.client) {
        setSelectedClient(res.payload.client);
        resetFormValues(res.payload.client);
        toast.success('Client updated successfully');
      } else if (res.error) {
        toast.error(res.payload || 'Failed to update client');
      }
    } else {
      const res = await dispatch(createClient({ ...clientData }));

      if (res.payload && res.payload.client) {
        setIsModalOpen(false);
        resetFormValues(res.payload);
        toast.success('Client created successfully');
      } else if (res.error) {
        toast.error(res.payload || 'Failed to create client');
      }
    }
  };

  const handleEdit = client => {
    setSelectedClient(client);
    setIsModalOpen(true);
    setModalMode('edit');
  };
  const handleCreateClient = () => {
    setSelectedClient(null);
    setIsModalOpen(true);
    setModalMode('create');
  };

  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="flex min-h-full flex-col items-start gap-8">
      <h2 className="text-3xl font-semibold">Clients</h2>
      <div className="flex min-h-full w-full flex-col gap-4">
        <SearchBar
          value={query}
          onChange={handleSearchChange}
          onClick={handleCreateClient}
        />

        {loading ? (
          <p>Loading...</p>
        ) : clients.length === 0 ? (
          <p>No clients found.</p>
        ) : (
          <table className="w-full border-collapse overflow-hidden rounded border bg-[var(--color-base-component)] leading-9">
            <thead>
              <tr className="bg-[var(--color-base-component)]">
                <th className="border px-4 py-2">First Name</th>
                <th className="border px-4 py-2">Last Name</th>
                <th className="border px-4 py-2">Phone Number</th>
                <th className="border px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {clients.map(client => (
                <tr
                  key={client.id}
                  className="leading-9 hover:bg-[var(--color-base-component-hover)]"
                  onDoubleClick={() => handleEdit(client)}
                >
                  <td className="border px-4 py-2">{client.first_name}</td>
                  <td className="border px-4 py-2">{client.last_name}</td>
                  <td className="border px-4 py-2">{client.phone_number}</td>
                  <td className="space-x-2 border px-4 py-2">
                    <ActionsMenu
                      onDelete={() => dispatch(deleteClient(client.id))}
                      onEdit={() => handleEdit(client)}
                      clientId={client.id}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ClientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={modalMode}
        setModalMode={setModalMode}
        client={selectedClient}
        onSave={handleSave}
      />

      <Pagination
        currentPage={page}
        total={total}
        pageSize={page_size}
        onPageChange={handlePageChange}
      />

      <ToastContainer />
    </div>
  );
};

export default Clients;
