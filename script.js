const STORAGE_KEY = 'bookHeavenBooks'
const GOAL_KEY = 'bookHeavenGoal'

let books = []
let currentFilter = 'All'

try {
  books = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []

  if (!Array.isArray(books)) {
    books = []
  }
} catch {
  books = []
}

let readingGoal = Number(localStorage.getItem(GOAL_KEY)) || 12

const $ = id => document.getElementById(id)

const bookModal = $('bookModal')
const bookForm = $('bookForm')

// SAVE BOOKS

function saveBooks () {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books))
}

// TOAST MESSAGE

let toastTimer

function showToast (message) {
  const toast = $('toast')

  toast.textContent = message
  toast.classList.add('show')

  clearTimeout(toastTimer)

  toastTimer = setTimeout(() => {
    toast.classList.remove('show')
  }, 2500)
}

// DATE

function displayDate () {
  $('todayDate').textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })
}

// PAGE NAVIGATION

const headings = {
  dashboard: 'Your Reading Dashboard',
  books: 'My Personal Bookshelf',
  reading: 'Currently Reading',
  wishlist: 'Your Reading Wishlist',
  completed: 'Completed Books',
  reviews: 'Your Book Reviews'
}

function openPage (pageName) {
  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active')
  })

  const selectedPage = $(pageName)

  if (!selectedPage) return

  selectedPage.classList.add('active')

  document.querySelectorAll('.nav-link').forEach(button => {
    button.classList.toggle('active', button.dataset.page === pageName)
  })

  $('pageHeading').textContent = headings[pageName] || 'BOOK heaven'

  $('searchInput').value = ''

  renderAll()
}

document.querySelectorAll('.nav-link').forEach(button => {
  button.addEventListener('click', () => {
    openPage(button.dataset.page)
  })
})

document.querySelectorAll('[data-goto]').forEach(button => {
  button.addEventListener('click', () => {
    openPage(button.dataset.goto)
  })
})

// OPEN ADD BOOK MODAL

function openAddModal () {
  bookForm.reset()

  $('bookId').value = ''

  $('modalHeading').textContent = 'Add a New Book'

  $('currentPageInput').value = 0

  bookModal.classList.add('show')
}

// CLOSE MODAL

function closeBookModal () {
  bookModal.classList.remove('show')
}

$('addBookBtn').addEventListener('click', openAddModal)

$('heroAddBtn').addEventListener('click', openAddModal)

$('closeModal').addEventListener('click', closeBookModal)

$('cancelModal').addEventListener('click', closeBookModal)

bookModal.addEventListener('click', event => {
  if (event.target === bookModal) {
    closeBookModal()
  }
})

// ADD OR EDIT BOOK

bookForm.addEventListener('submit', event => {
  event.preventDefault()

  const id = $('bookId').value

  const title = $('titleInput').value.trim()

  const author = $('authorInput').value.trim()

  const pages = Math.max(0, Number($('pagesInput').value) || 0)

  let currentPage = Math.max(0, Number($('currentPageInput').value) || 0)

  const status = $('statusInput').value

  const cover = $('coverInput').value.trim()

  const rating = Number($('ratingInput').value)

  const review = $('reviewInput').value.trim()

  if (!title || !author) {
    showToast('Please enter the book title and author.')
    return
  }

  if (pages > 0 && currentPage > pages) {
    showToast('Pages read cannot exceed total pages.')
    return
  }

  if (status === 'Completed' && pages > 0) {
    currentPage = pages
  }

  if (status !== 'Completed' && pages > 0 && currentPage === pages) {
    showToast('Select Completed if you finished the book.')
    return
  }

  const bookData = {
    id: id || Date.now().toString(),
    title,
    author,
    pages,
    currentPage,
    status,
    cover,
    rating,
    review,
    date: new Date().toISOString()
  }

  if (id) {
    const index = books.findIndex(book => book.id === id)

    if (index !== -1) {
      books[index] = {
        ...books[index],
        ...bookData
      }
    }

    showToast('Book updated successfully!')
  } else {
    books.unshift(bookData)

    showToast('Book added to your library!')
  }

  saveBooks()

  closeBookModal()

  renderAll()
})

// EDIT BOOK

function editBook (id) {
  const book = books.find(book => book.id === id)

  if (!book) return

  $('bookId').value = book.id
  $('titleInput').value = book.title
  $('authorInput').value = book.author
  $('pagesInput').value = book.pages
  $('currentPageInput').value = book.currentPage
  $('statusInput').value = book.status
  $('coverInput').value = book.cover || ''
  $('ratingInput').value = book.rating || 0
  $('reviewInput').value = book.review || ''

  $('modalHeading').textContent = 'Edit Book'

  bookModal.classList.add('show')
}

// DELETE BOOK

function deleteBook (id) {
  const confirmed = confirm('Are you sure you want to delete this book?')

  if (!confirmed) return

  books = books.filter(book => book.id !== id)

  saveBooks()

  renderAll()

  showToast('Book removed from your library.')
}

// UPDATE READING PROGRESS

function updateProgress (id) {
  const book = books.find(book => book.id === id)

  if (!book) return

  if (!book.pages || book.pages < 1) {
    showToast('Please add the total pages first.')
    return
  }

  const input = prompt(
    `How many pages have you read in "${book.title}"?`,
    book.currentPage
  )

  if (input === null) return

  const pages = Number(input)

  if (!Number.isInteger(pages) || pages < 0 || pages > book.pages) {
    showToast(`Enter a number between 0 and ${book.pages}.`)
    return
  }

  book.currentPage = pages

  if (pages === book.pages) {
    book.status = 'Completed'
    showToast('Congratulations! You completed this book! 🎉')
  } else if (pages > 0) {
    book.status = 'Currently Reading'
    showToast('Reading progress updated!')
  } else {
    showToast('Reading progress updated!')
  }

  saveBooks()

  renderAll()
}

// START READING

function startReading (id) {
  const book = books.find(book => book.id === id)

  if (!book) return

  book.status = 'Currently Reading'

  saveBooks()

  renderAll()

  showToast('Happy reading! 📖')
}

// MOVE TO WISHLIST

function moveToWishlist (id) {
  const book = books.find(book => book.id === id)

  if (!book) return

  book.status = 'Want to Read'

  saveBooks()

  renderAll()

  showToast('Book moved to your wishlist.')
}

// ESCAPE TEXT

function escapeHTML (value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    character =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[character])
  )
}

// BOOK COVER

function createCover (book) {
  if (book.cover) {
    return `
      <img
        src="${escapeHTML(book.cover)}"
        alt="${escapeHTML(book.title)} cover"
        onerror="this.style.display='none'; this.nextElementSibling.style.display='block';"
      >

      <div class="cover-placeholder" style="display:none">
        📖
      </div>
    `
  }

  return `
    <div class="cover-placeholder">
      📖
    </div>
  `
}

// BOOK CARD

function createBookCard (book) {
  const progress =
    book.pages > 0
      ? Math.min(100, Math.round((book.currentPage / book.pages) * 100))
      : 0

  const showProgress = book.status === 'Currently Reading'

  let actionButton = ''

  if (book.status === 'Currently Reading') {
    actionButton = `
      <button class="read-btn"
        onclick="updateProgress('${book.id}')">
        Update Pages
      </button>
    `
  } else if (book.status === 'Want to Read') {
    actionButton = `
      <button class="read-btn"
        onclick="startReading('${book.id}')">
        Start Reading
      </button>
    `
  } else {
    actionButton = `
      <button class="read-btn"
        onclick="moveToWishlist('${book.id}')">
        Add to Wishlist
      </button>
    `
  }

  return `
    <article class="book-card">

      <div class="book-cover">
        ${createCover(book)}
      </div>

      <div class="book-info">

        <h3 title="${escapeHTML(book.title)}">
          ${escapeHTML(book.title)}
        </h3>

        <p>by ${escapeHTML(book.author)}</p>

        <span class="book-status">
          ${escapeHTML(book.status)}
        </span>

        ${
          showProgress
            ? `
              <div class="book-progress">

                <small>
                  <span>
                    ${book.currentPage} / ${book.pages || '?'} pages
                  </span>

                  <span>
                    ${book.pages ? progress + '%' : 'No pages set'}
                  </span>
                </small>

                <div class="progress-track">
                  <div
                    class="progress-fill"
                    style="width:${progress}%">
                  </div>
                </div>

              </div>
            `
            : ''
        }

        <div class="book-actions">

          ${actionButton}

          <button class="edit-btn"
            onclick="editBook('${book.id}')">
            Edit
          </button>

          <button class="delete-btn"
            onclick="deleteBook('${book.id}')">
            Delete
          </button>

        </div>

      </div>

    </article>
  `
}

// EMPTY MESSAGE

function emptyMessage (icon, title, description) {
  return `
    <div class="empty-state">

      <div class="empty-icon">${icon}</div>

      <h3>${title}</h3>

      <p>${description}</p>

    </div>
  `
}

// SEARCH MATCHING

function matchesSearch (book) {
  const search = $('searchInput').value.trim().toLowerCase()

  const title = String(book.title || '').toLowerCase()

  const author = String(book.author || '').toLowerCase()

  return title.includes(search) || author.includes(search)
}

// RENDER BOOK LIST

function renderBookList (containerId, list, emptyTitle, emptyDescription) {
  const container = $(containerId)

  if (!container) return

  if (!list.length) {
    container.innerHTML = emptyMessage('📚', emptyTitle, emptyDescription)
    return
  }

  container.innerHTML = list.map(createBookCard).join('')
}

// RENDER ALL BOOKS

function renderAllBooks () {
  const search = $('searchInput').value.trim()

  let filtered

  if (search) {
    // Search the entire bookshelf
    filtered = books.filter(matchesSearch)
  } else {
    // Apply selected category when not searching
    filtered = books.filter(book => {
      return currentFilter === 'All' || book.status === currentFilter
    })
  }

  // Display search results
  if (search && filtered.length === 0) {
    $('allBooks').innerHTML = emptyMessage(
      '🔍',
      'No matching books found.',
      'Try searching with another book title or author name.'
    )
  } else {
    renderBookList(
      'allBooks',
      filtered,
      'Your bookshelf is waiting!',
      'Add your first book and start building your collection.'
    )
  }

  const reading = books.filter(book => book.status === 'Currently Reading')
  const wishlist = books.filter(book => book.status === 'Want to Read')
  const completed = books.filter(book => book.status === 'Completed')

  renderBookList(
    'readingList',
    reading.filter(matchesSearch),
    'Nothing on your reading desk yet!',
    'Add a book and mark it as Currently Reading.'
  )

  renderBookList(
    'wishlistList',
    wishlist.filter(matchesSearch),
    'Your wishlist is empty!',
    'Save books you would love to read in the future.'
  )

  renderBookList(
    'completedList',
    completed.filter(matchesSearch),
    'No completed books yet!',
    'Finish your first book and it will appear here.'
  )

  const recent = books.filter(matchesSearch).slice(0, 4)

  renderBookList(
    'recentBooks',
    recent,
    'Your library is waiting!',
    'Add your first book to see it here.'
  )
}

// RENDER REVIEWS

function renderReviews () {
  const reviewedBooks = books.filter(book => book.review && book.review.trim())

  if (!reviewedBooks.length) {
    $('reviewList').innerHTML = emptyMessage(
      '✍️',
      'No reviews written yet!',
      'Add a review to any book to see your thoughts collected here.'
    )

    return
  }

  $('reviewList').innerHTML = reviewedBooks
    .map(book => {
      const stars =
        '★'.repeat(book.rating || 0) + '☆'.repeat(5 - (book.rating || 0))

      return `
        <div class="review-card">

          <h3>${escapeHTML(book.title)}</h3>

          <p class="review-author">
            by ${escapeHTML(book.author)}
          </p>

          <div class="review-stars">${stars}</div>

          <p class="review-text">
            ${escapeHTML(book.review)}
          </p>

          <div class="book-actions">
            <button class="edit-btn"
              onclick="editBook('${book.id}')">
              Edit Review
            </button>
          </div>

        </div>
      `
    })
    .join('')
}

// STATISTICS

function renderStatistics () {
  const total = books.length

  const reading = books.filter(
    book => book.status === 'Currently Reading'
  ).length

  const completed = books.filter(book => book.status === 'Completed').length

  const wishlist = books.filter(book => book.status === 'Want to Read').length

  $('totalBooks').textContent = total
  $('readingBooks').textContent = reading
  $('completedBooks').textContent = completed
  $('wishlistBooks').textContent = wishlist

  $('goalCompleted').textContent = completed
  $('goalTarget').textContent = readingGoal

  const percentage = Math.min(100, Math.round((completed / readingGoal) * 100))

  $('goalPercent').textContent = percentage + '%'
  $('goalBar').style.width = percentage + '%'

  $('goalInput').value = readingGoal
}

// READING GOAL

$('saveGoalBtn').addEventListener('click', () => {
  const newGoal = Number($('goalInput').value)

  if (!Number.isInteger(newGoal) || newGoal < 1) {
    showToast('Please enter a valid reading goal.')
    return
  }

  readingGoal = newGoal

  localStorage.setItem(GOAL_KEY, readingGoal)

  renderStatistics()

  showToast('Your reading goal has been updated!')
})

// FILTERS

document.querySelectorAll('.filter-btn').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.classList.remove('active')
    })

    button.classList.add('active')

    currentFilter = button.dataset.filter

    renderAllBooks()
  })
})

// SEARCH

function performSearch () {
  const search = $('searchInput').value.trim()

  // Automatically open My Bookshelf
  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active')
  })

  $('books').classList.add('active')

  // Update navigation
  document.querySelectorAll('.nav-link').forEach(button => {
    button.classList.toggle(
      'active',
      button.dataset.page === 'books'
    )
  })

  // Update heading
  $('pageHeading').textContent = headings.books

  // Reset category filter
  currentFilter = 'All'

  document.querySelectorAll('.filter-btn').forEach(button => {
    button.classList.toggle(
      'active',
      button.dataset.filter === 'All'
    )
  })

  renderAllBooks()
}

// Search while typing
$('searchInput').addEventListener('input', performSearch)

// Search on Enter
$('searchInput').addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    event.preventDefault()
    performSearch()
  }
})

// RENDER EVERYTHING

function renderAll () {
  renderStatistics()
  renderAllBooks()
  renderReviews()
}

// INITIALIZE WEBSITE

displayDate()
renderAll()