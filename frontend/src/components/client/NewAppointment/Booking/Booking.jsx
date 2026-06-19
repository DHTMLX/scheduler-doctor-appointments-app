import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Booking } from '@dhx/trial-booking';
import { g2l, l2g } from '../../../../utils/helpers';
import '@dhx/trial-booking/dist/booking.css';
import './Booking.css';

import { apiURL } from '../../../../env.js';
import { fetchClientById } from '../../../../features/clientSlice.js';
import { getToken, getUserId } from '../../../../auth/session';

const BookingWidget = () => {
  const navigate = useNavigate();
  const { doctors } = useSelector(state => state.doctors);
  const dispatch = useDispatch();
  const [client, setClient] = useState(null);

  let container = useRef();
  const cardShape = {
    review: false,
    subtitle: false,
    price: false,
    details: false,
  };
  const infoShape = {
    preview: true,
    category: true,
    title: true,
    price: false,
    details: false,
  };
  const filterShape = {
    text: [
      { id: 'category', label: 'speciality', suggest: true },
      { id: 'title', label: 'specialist', suggest: true },
      { id: 'details', label: 'location' },
    ],
    date: true,
    autoApply: true,
  };

  useEffect(() => {
    const loadClient = async () => {
      const userId = getUserId() || '';
      const res = userId ? await dispatch(fetchClientById(userId)) : null;
      setClient(res?.payload?.client || null);
    };
    loadClient();
  }, [dispatch]);

  useEffect(() => {
    const handleSlotReservation = event => {
      const { confirm, slot, data } = event;

      // format data that sends to the backend
      const info = {
        user_id: Number(getUserId()),
        doctor_id: Number(slot.id),
        start_datetime: l2g(slot.time[0]),
        end_datetime: l2g(slot.time[0] + slot.time[1] * 60 * 1000),
        status: 'scheduled',
        notes: data.description,
        contact_info: [data.address, data.phone, data.email]
          .filter(field => !!field)
          .join(', '),
        name: data.name,
      };

      localStorage.setItem('name', data.name);
      localStorage.setItem('phone', data.phone);

      fetch(`${apiURL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(info),
      }).then(response => {
        if (response.ok) confirm.done();
        else confirm.error();
      });
    };

    const bookingWidget = new Booking(container.current, {
      data: [],
    });
    const cloneDoctors = structuredClone(doctors);
    cloneDoctors.forEach((unit, index) => {
      if (!unit.title) {
        unit.title = `Dr. ${unit.first_name} ${unit.last_name}`;
      }
      if (!unit.preview) {
        unit.preview = `https://snippet.dhtmlx.com/codebase/data/booking/01/img/${index + 10}.jpg`;
      }
      // g2l required !!!!!
      if (unit.usedSlots) unit.usedSlots = unit.usedSlots.map(g2l);
      if (unit.slots) {
        unit.slots = unit.slots.map(slot => {
          if (slot.dates) {
            return {
              ...slot,
              dates: slot.dates.map(g2l),
            };
          }
          return slot;
        });
      }
    });

    bookingWidget.setConfig({
      data: cloneDoctors,
      infoShape: infoShape,
      filterShape: filterShape,
      cardShape: cardShape,
      formShape: [
        {
          comp: 'text',
          key: 'name',
          label: 'Name',
          required: true,
        },
        {
          comp: 'text',
          key: 'phone',
          label: 'Phone',
          required: true,
          validation: val => {
            const regEx =
              /^\s*(?:\+?(\d{1,3}))?[-. (]*(\d{3})[-. )]*(\d{3})[-. ]*(\d{3,4})(?: *x(\d+))?\s*$/g;
            return regEx.test(val);
          },
          errorMessage:
            ' should contain a valid phone number (e.g. +1 234-567-8900)',
        },
        {
          comp: 'text',
          key: 'address',
          label: 'Address',
        },
        {
          comp: 'text',
          key: 'email',
          label: 'Email',
          errorMessage: ' should contain a valid email address',
        },
        {
          comp: 'textarea',
          key: 'description',
          label: 'Description',
        },
      ],
    });

    bookingWidget.setConfirmHandler(handleSlotReservation);
    // add custom button
    bookingWidget.api.on('confirm-slot', obj => {
      setTimeout(function () {
        let form = document.querySelector('.wx-window');
        if (form) {
          const customButton = document.createElement('div');
          customButton.addEventListener('click', function () {
            navigate('/client/my-appointments');
          });
          customButton.innerHTML = 'My Appointments';
          customButton.classList.add('customLink');
          customButton.className = 'customLink';
          form.appendChild(customButton);
        }
      }, 0);
    });
    //add pre input values
    bookingWidget.api.on('select-slot', obj => {
      setTimeout(function () {
        let nameControl = document.querySelectorAll('.wx-field-control')[0];
        let phoneControl = document.querySelectorAll('.wx-field-control')[1];
        let addressControl = document.querySelectorAll('.wx-field-control')[2];
        let emailControl = document.querySelectorAll('.wx-field-control')[3];
        let descControl = document.querySelectorAll('.wx-field-control')[4];
        if (nameControl) {
          let input = nameControl.querySelector('input');
          if (input) {
            input.value = client
              ? `${client.first_name} ${client.last_name}`
              : '';
            input.dispatchEvent(new Event('input', { bubbles: true }));
          }
        }
        if (phoneControl) {
          let input = phoneControl.querySelector('input');
          if (input) {
            input.value = client ? `${client.phone_number}` : '';
            if (input.value) {
              input.dispatchEvent(new Event('input', { bubbles: true }));
            }
            input.maxLength = 15;
            input.placeholder = '+1 xxx-xxx-xxxx';
            // custom phone mask
            input.addEventListener('input', function (e) {
              let digits = e.target.value.replace(/\D/g, '');
              if (digits.startsWith('1')) {
                digits = digits.substring(1);
              }
              if (digits.length > 10) {
                digits = digits.substring(0, 10);
              }
              let formatted = '+1 ';
              if (digits.length > 0) {
                formatted += digits.substring(0, 3); // Area code
              }
              if (digits.length >= 4) {
                formatted += '-' + digits.substring(3, 6); // Next 3 digits
              }
              if (digits.length >= 7) {
                formatted += '-' + digits.substring(6, 10); // Last 4 digits
              }
              e.target.value = formatted;
            });
          }
        }
        if (addressControl) {
          let input = addressControl.querySelector('input');
          if (input) {
            input.value = client.address || '';
            input.dispatchEvent(new Event('input', { bubbles: true }));
          }
        }
        if (emailControl) {
          let input = emailControl.querySelector('input');
          if (input) {
            input.value = client.email || '';
            input.dispatchEvent(new Event('input', { bubbles: true }));
          }
        }
        if (descControl) {
          let input = descControl.querySelector('textarea');
          if (input) {
            input.value = client.description || '';
            input.dispatchEvent(new Event('input', { bubbles: true }));
          }
        }
      }, 0);
    });
    return () => {
      bookingWidget.destructor();
    };
  }, [doctors, client]);
  return <div ref={container} id="booking" className="h-full"></div>;
};
export default BookingWidget;
