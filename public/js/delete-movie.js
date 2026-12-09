const form = document.getElementById('deleteForm');

if (form) {
  form.addEventListener('submit', function (e) {
    if (!confirm('Are you sure you want to delete this movie?')) {
      e.preventDefault();
    }
  });
}
