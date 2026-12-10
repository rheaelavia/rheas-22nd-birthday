
(() => {
  // =====================================
  // ELEMENTS
  // =====================================

  const input = document.getElementById('photo-input');
  const submit = document.getElementById('upload-submit');
  const status = document.getElementById('upload-status');
  const grid = document.getElementById('photo-grid');

  const nameInput = document.getElementById('guest-name');
  const captionInput = document.getElementById('photo-caption');

  let selected = [];

  const MAX_SIZE = 5 * 1024 * 1024;

  const allowed = [
    'image/jpeg',
    'image/png',
    'image/webp'
  ];

  // =====================================
  // SUPABASE CONNECTION
  // =====================================

  const configured = Boolean(
    window.SUPABASE_URL &&
    window.SUPABASE_ANON_KEY &&
    window.supabase
  );

  const client = configured
    ? window.supabase.createClient(
        window.SUPABASE_URL,
        window.SUPABASE_ANON_KEY
      )
    : null;

  const BUCKET_NAME = 'birthday-photos';
  const TABLE_NAME = 'birthday_photos';

  // =====================================
  // STATUS MESSAGES
  // =====================================

  function showStatus(message, error = false) {
    if (!status) return;

    status.textContent = message;
    status.classList.toggle('error', error);
  }

  // =====================================
  // EMPTY GALLERY
  // =====================================

  function showEmpty() {
    if (!grid || grid.children.length > 0) return;

    grid.innerHTML = `
      <div class="empty-gallery">
        <span>✧</span>
        <p>Your shared memories will appear here.</p>
      </div>
    `;
  }

  // =====================================
  // DISPLAY PHOTO CARD
  // =====================================

  function renderCard(url, name, caption) {
    const card = document.createElement('article');
    card.className = 'photo-card';

    const img = document.createElement('img');
    img.src = url;
    img.alt = caption || 'A birthday memory';
    img.loading = 'lazy';

    const meta = document.createElement('div');
    meta.className = 'photo-meta';

    if (caption) {
      const cap = document.createElement('p');
      cap.textContent = caption;
      meta.append(cap);
    }

    if (name) {
      const by = document.createElement('small');
      by.textContent = `— ${name}`;
      meta.append(by);
    }

    card.append(img, meta);
    grid.append(card);
  }

  // =====================================
  // LOAD SHARED PHOTOS
  // =====================================

  async function loadPhotos() {
    if (!client) {
      showEmpty();

      showStatus(
        'Supabase is not connected. Check your config.js URL and publishable key.',
        true
      );

      return;
    }

    showStatus('Connecting to the photo gallery...');

    try {
      const { data, error } = await client
        .from(TABLE_NAME)
        .select('id, file_path, guest_name, caption, created_at')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        console.error('Supabase gallery error:', error);

        showEmpty();

        showStatus(
          'Gallery error: ' + error.message,
          true
        );

        return;
      }

      grid.innerHTML = '';

      for (const photo of data || []) {
        const { data: publicData } = client
          .storage
          .from(BUCKET_NAME)
          .getPublicUrl(photo.file_path);

        if (publicData && publicData.publicUrl) {
          renderCard(
            publicData.publicUrl,
            photo.guest_name,
            photo.caption
          );
        }
      }

      showEmpty();

      showStatus(
        data && data.length
          ? `${data.length} shared memories loaded.`
          : 'No photos yet. Be the first to share a memory!'
      );

    } catch (error) {
      console.error('Unexpected gallery error:', error);

      showEmpty();

      showStatus(
        'Connection error: ' + error.message,
        true
      );
    }
  }

  // =====================================
  // SELECT PHOTOS
  // =====================================

  if (input) {
    input.addEventListener('change', () => {
      selected = Array.from(input.files || []);

      const invalid = selected.find(file =>
        !allowed.includes(file.type) ||
        file.size > MAX_SIZE
      );

      if (invalid) {
        selected = [];
        input.value = '';

        submit.disabled = true;

        showStatus(
          'One of those files is too big or is not JPG, PNG or WebP. Each photo must be 5 MB or less.',
          true
        );

        return;
      }

      submit.disabled = selected.length === 0;

      showStatus(
        selected.length
          ? `${selected.length} photo${selected.length === 1 ? '' : 's'} selected.`
          : 'Choose photos from your phone or computer. JPG, PNG or WebP; up to 5 MB each.'
      );
    });
  }

  // =====================================
  // UPLOAD PHOTOS
  // =====================================

  if (submit) {
    submit.addEventListener('click', async () => {
      if (!client) {
        showStatus(
          'Gallery setup is not connected. Check config.js.',
          true
        );

        return;
      }

      if (!selected.length) return;

      submit.disabled = true;

      const name = nameInput.value.trim();
      const caption = captionInput.value.trim();

      let uploaded = 0;

      try {
        for (const file of selected) {
          const safeName = file.name
            .toLowerCase()
            .replace(/[^a-z0-9._-]/g, '-')
            .slice(-80);

          const path = `${crypto.randomUUID()}-${safeName}`;

          showStatus(
            `Uploading photo ${uploaded + 1} of ${selected.length}...`
          );

          // Upload image to Supabase storage.
          const { error: storageError } = await client
            .storage
            .from(BUCKET_NAME)
            .upload(path, file, {
              contentType: file.type,
              upsert: false
            });

          if (storageError) {
            throw new Error(
              'Photo upload failed: ' + storageError.message
            );
          }

          // Save photo details in the database.
          const { error: rowError } = await client
            .from(TABLE_NAME)
            .insert({
              file_path: path,
              guest_name: name || null,
              caption: caption || null
            });

          if (rowError) {
            throw new Error(
              'Photo uploaded, but its details could not be saved: ' +
              rowError.message
            );
          }

          uploaded++;
        }

        selected = [];
        input.value = '';

        if (captionInput) captionInput.value = '';

        showStatus(
          `${uploaded} photo${uploaded === 1 ? '' : 's'} shared. Thank you!`
        );

        await loadPhotos();

      } catch (error) {
        console.error('Upload error:', error);

        showStatus(error.message, true);

      } finally {
        submit.disabled = selected.length === 0;
      }
    });
  }

  // =====================================
  // THANK YOU MESSAGE SCROLL REVEAL
  // =====================================

  const thankYou = document.querySelector('.thankyou-copy');

  if (
    'IntersectionObserver' in window &&
    thankYou
  ) {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            thankYou.classList.add('is-visible');
            observer.disconnect();
          }
        });
      },
      {
        threshold: 0.2
      }
    );

    observer.observe(thankYou);

  } else if (thankYou) {
    thankYou.classList.add('is-visible');
  }

  // =====================================
  // START GALLERY
  // =====================================

  loadPhotos();

})();
