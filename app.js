const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#main-nav');
const bookingDialog = document.querySelector('#booking-dialog');
const bookingForm = document.querySelector('#booking-form');
const callDialog = document.querySelector('#call-dialog');
let previousFocus = null;

function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Открыть меню');
  navigation.classList.remove('is-open');
}

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Открыть меню' : 'Закрыть меню');
  navigation.classList.toggle('is-open', !isOpen);
});

navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMenu();
});
window.matchMedia('(min-width: 701px)').addEventListener('change', event => {
  if (event.matches) closeMenu();
});

function openDialog(dialog) {
  previousFocus = document.activeElement;
  closeMenu();
  dialog.showModal();
  document.body.classList.add('modal-open');
}

document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', event => {
    const box = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    if (previousFocus?.isConnected && previousFocus.getClientRects().length) previousFocus.focus({ preventScroll: true });
    else menuButton.focus({ preventScroll: true });
  });
});

document.querySelectorAll('[data-book]').forEach(button => {
  button.addEventListener('click', () => {
    bookingForm.reset();
    document.querySelector('#booking-form-view').hidden = false;
    document.querySelector('#booking-success').hidden = true;
    bookingDialog.setAttribute('aria-labelledby', 'booking-title');
    if (button.dataset.book) bookingForm.elements.problem.value = button.dataset.book;
    openDialog(bookingDialog);
    bookingDialog.scrollTop = 0;
  });
});

bookingForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!bookingForm.reportValidity()) return;
  const fields = Object.fromEntries(new FormData(bookingForm));
  fields.name = fields.name.trim();
  if (!fields.name) {
    bookingForm.elements.name.setCustomValidity('Укажите ваше имя.');
    bookingForm.elements.name.reportValidity();
    return;
  }
  const request = {
    ...fields,
    id: 'UB-' + Date.now().toString(36).toUpperCase(),
    createdAt: new Date().toISOString()
  };
  try {
    localStorage.setItem('ubenders-latest-service-slip', JSON.stringify(request));
  } catch { /* The slip still works if browser storage is unavailable. */ }
  document.querySelector('#success-summary').textContent = `${request.name}, ваш заказ-наряд подготовлен. Услуга: ${bookingForm.elements.problem.selectedOptions[0].textContent}. Район: ${request.neighborhood}.`;
  document.querySelector('#slip-number').textContent = request.id;
  document.querySelector('#save-status').textContent = 'Для согласования выезда позвоните по номеру 087-4773 и сообщите номер заказ-наряда.';
  document.querySelector('#booking-form-view').hidden = true;
  document.querySelector('#booking-success').hidden = false;
  const successHeading = document.querySelector('#booking-success h2');
  successHeading.id = 'success-title';
  successHeading.tabIndex = -1;
  bookingDialog.setAttribute('aria-labelledby', 'success-title');
  bookingDialog.scrollTop = 0;
  successHeading.focus({ preventScroll: true });
});

bookingForm.elements.name.addEventListener('input', () => bookingForm.elements.name.setCustomValidity(''));

document.querySelectorAll('[data-call]').forEach(button => button.addEventListener('click', () => {
  document.querySelector('#copy-status').textContent = '';
  document.querySelector('#copy-number').textContent = 'СКОПИРОВАТЬ НОМЕР';
  openDialog(callDialog);
}));

document.querySelector('#copy-number').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('087-4773');
    document.querySelector('#copy-number').textContent = 'НОМЕР СКОПИРОВАН';
    document.querySelector('#copy-status').textContent = 'Номер 087-4773 скопирован.';
  } catch {
    document.querySelector('#copy-status').textContent = 'Выделите и скопируйте номер выше: 087-4773.';
  }
});

