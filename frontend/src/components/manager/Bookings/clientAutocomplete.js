// Registers the custom `client_autocomplete` lightbox form block: a debounced
// client search with a dropdown, plus a "new client" button. Built with manual
// DOM because it lives inside a DHTMLX lightbox section.
import { escapeHtml } from '../../../utils/escapeHtml';

// Holds the current "click outside to close the dropdown" listener so we can
// remove the previous one before adding a new one. The lightbox re-runs
// set_value every time it opens, which would otherwise leak a document
// listener per open.
let outsideClickHandler = null;

const getAutocompleteElements = node => {
  const container = node.nextElementSibling || node;
  return {
    container,
    input: container.querySelector('.client_autocomplete_input'),
    hiddenInput: container.querySelector('.client_id_hidden'),
    clearBtn: container.querySelector('.clear_client_btn'),
    dropdown: container.querySelector('.client_autocomplete_dropdown'),
    createClientBtn: container.querySelector('.create_client_btn'),
  };
};

const getContactField = container => {
  return container
    .closest('.dhx_cal_larea')
    ?.children[1]?.querySelector('textarea');
};

const fillContactInfo = (container, phone, address) => {
  const contactField = getContactField(container);
  if (contactField) {
    const contactInfo = [phone, address].filter(Boolean).join(', ');
    contactField.value = contactInfo;
  }
};

const clearContactInfo = container => {
  const contactField = getContactField(container);
  if (contactField) {
    contactField.value = '';
  }
};

const selectClient = (elements, clientData) => {
  const { input, hiddenInput, clearBtn, dropdown, container } = elements;
  const { id, first_name, last_name, phone_number, address } = clientData;

  input.value = `${first_name} ${last_name}`;
  hiddenInput.value = id;
  dropdown.style.display = 'none';
  clearBtn.style.display = 'flex';
  input.style.paddingRight = '70px';

  fillContactInfo(container, phone_number, address);
};

const clearClientSelection = elements => {
  const { input, hiddenInput, clearBtn, dropdown, container } = elements;

  input.value = '';
  hiddenInput.value = '';
  dropdown.style.display = 'none';
  clearBtn.style.display = 'none';
  input.style.paddingRight = '5px';

  clearContactInfo(container);
};

const renderClientOption = client => `
  <div class="client_option bg-[var(--color-base-component)] hover:bg-[var(--color-base-300-hover)] transition-all duration-300"
    data-id="${escapeHtml(client.id)}"
    data-firstname="${escapeHtml(client.first_name || '')}"
    data-lastname="${escapeHtml(client.last_name || '')}"
    data-phone="${escapeHtml(client.phone_number || '')}"
    data-address="${escapeHtml(client.address || '')}"
    style="padding: 8px; cursor: pointer; border-bottom: 1px solid [var(--color-base-300)]">
    <strong>${escapeHtml(client.first_name)} ${escapeHtml(client.last_name)}</strong><br/>
    <small>${escapeHtml(client.phone_number || '')}</small>
  </div>
`;

export function registerClientAutocomplete(
  scheduler,
  { dispatch, fetchClients, onCreateClient }
) {
  scheduler.form_blocks.client_autocomplete = {
    render: function () {
      return `
        <div class="dhx_cal_ltext client_autocomplete_container relative flex flex-col gap-2">
          <input
            type="text"
            class="client_autocomplete_input"
            placeholder="Start typing client name..."
            style="width: 100%; padding: 5px; box-sizing: border-box;"
          />
          <input type="hidden" class="client_id_hidden" />
          <button
            type="button"
            style="display: none;"
            class="clear_client_btn h-6 transition-all duration-300 items-center gap-1 px-1 bg-[var(--color-base-300)] hover:bg-[var(--color-base-300-hover)] font-normal rounded-md absolute right-1 top-1"
          >
            <span class="text-sm text-[var(--color-base-900)]">clear</span>
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="h-full text-[var(--color-base-900)] stroke-[var(--color-base-900)]"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M8 8L16 16" stroke-width="0.72" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M16 8L8 16"  stroke-width="0.72" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>
          </button>

          <div
            class="client_autocomplete_dropdown bg-[var(--color-base-component)] hover:bg-[var(--color-base-component-hover)]"
            style="position: absolute; top: 50%; left: 0; right: 0; border: 1px solid #ccc; max-height: 200px; overflow-y: auto; z-index: 10; display: none; box-shadow: 0 2px 5px rgba(0,0,0,0.2);"
          ></div>
          <button
            type="button"
            class="create_client_btn flex h-8 px-1 items-center bg-[var(--dhx-scheduler-base-colors-primary)] hover:bg-[var(--dhx-scheduler-base-colors-primary-hover)] text-white transition-all duration-300 font-normal rounded-md w-28 justify-center"
          >
            <span class="text-sm text-white">+ new client</span>
          </button>
        </div>
      `;
    },
    set_value: function (node, value, ev) {
      const elements = getAutocompleteElements(node);
      const { input, hiddenInput, clearBtn, dropdown, createClientBtn, container } =
        elements;

      if (value && ev.client_id) {
        input.value = value;
        hiddenInput.value = ev.client_id;
        clearBtn.style.display = 'flex';
        input.style.paddingRight = '70px';
      } else {
        input.value = '';
        hiddenInput.value = '';
        clearBtn.style.display = 'none';
        input.style.paddingRight = '5px';
      }

      let searchTimeout;

      input.addEventListener('input', async function (e) {
        const query = e.target.value.trim();
        clearTimeout(searchTimeout);

        if (query.length < 2) {
          dropdown.style.display = 'none';
          dropdown.innerHTML = '';
          return;
        }

        searchTimeout = setTimeout(async () => {
          try {
            const res = await dispatch(fetchClients({ page_size: 10, query }));

            if (res.payload?.clients?.length > 0) {
              dropdown.innerHTML = res.payload.clients
                .map(renderClientOption)
                .join('');
              dropdown.style.display = 'block';

              dropdown.querySelectorAll('.client_option').forEach(option => {
                option.addEventListener('click', function () {
                  selectClient(elements, {
                    id: this.dataset.id,
                    first_name: this.dataset.firstname,
                    last_name: this.dataset.lastname,
                    phone_number: this.dataset.phone,
                    address: this.dataset.address,
                  });
                });
              });
            } else {
              dropdown.innerHTML =
                '<div style="padding: 8px; color: #999;">No clients found</div>';
              dropdown.style.display = 'block';
            }
          } catch (error) {
            console.error('Error fetching clients:', error);
            dropdown.innerHTML =
              '<div style="padding: 8px; color: red;">Error loading clients</div>';
            dropdown.style.display = 'block';
          }
        }, 300);
      });

      clearBtn.addEventListener('click', () => clearClientSelection(elements));

      createClientBtn.addEventListener('click', () => onCreateClient());

      // Replace any previous outside-click listener so it doesn't accumulate
      // across lightbox openings.
      if (outsideClickHandler) {
        document.removeEventListener('click', outsideClickHandler);
      }
      outsideClickHandler = e => {
        if (!container.contains(e.target)) {
          dropdown.style.display = 'none';
        }
      };
      document.addEventListener('click', outsideClickHandler);
    },
    get_value: function (node, ev) {
      const { input, hiddenInput } = getAutocompleteElements(node);

      ev.client_id = hiddenInput.value ? parseInt(hiddenInput.value) : null;
      return input.value;
    },

    focus: function (node) {
      const { input } = getAutocompleteElements(node);
      input.focus();
    },
  };
}
