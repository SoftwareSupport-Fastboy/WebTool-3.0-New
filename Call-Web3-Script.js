// Loading các js UI không cần đăng nhập ngay khi load trang
document.addEventListener('DOMContentLoaded', function () {
    checkPermissions();
    RemIntoPixel();

    ContentOfBeforeInPaste();
    enableWhiteDeleteIcon();
    BlockAllInputContainer();
    initInputEvents();
    SwitchIntoDarkMode();
    loadLichTrucCopy();
    StaffFilterButton();
    initChamCongToggle();
    handleCheckboxState('.lock-combo-activate');

    // Lắng nghe các sự kiện online và offline khi DOM đã được tải xong
    window.addEventListener('offline', showOffline);
    window.addEventListener('online', showOnline);
    if (!navigator.onLine) {
        showOffline();
    } else {
        document.getElementById('Offline-Online-Container').classList.add('hidden_visibility');
    }
});

// Sự kiện KeyDown
document.addEventListener('keydown', function (event) {
    KeyDownEnterEscFindCustomers(event);
    handleClearInputTextareaOnKeydown(event);
});

let isAppLoggedIn = false;

// Khi Login Google + Whitelist thành công
async function LoginSuccessfull() {
    if (isAppLoggedIn) return;
    isAppLoggedIn = true;

    document.getElementById('Page_after_login').classList.remove('DisplayNoneST');
    document.getElementById('Login_CreateAccount_Container').classList.add('DisplayNoneST');

    setupTextStyleButtons();
    setupClearFormatOnClick();
    setupColorButtons();
    setupSymbolButtons();

    // Tải More Documents trước rồi mới tick các dòng Favorite cá nhân
    try {
        await fetchAndDisplayDocumentsNEW();
        await loadPersonalFavoriteRowInMoreDocumentNEW();
        document.querySelectorAll('.Favorite_row').forEach(row => {
            row.style.display = 'flex';
        });
    } catch (error) {
        console.error('Lỗi khi tải More Documents / Favorite:', error);
        StatusUpdateBox("More Document", "Lỗi khi tải dữ liệu tài liệu", 'red');
    }

    // Tải các dữ liệu nội bộ khác song song từ Supabase
    fetchInitMainInterface();
    fetchSMSData();
    fetchAndDisplayAnnoucements();
    LoadTagsInMoreDocumentNEW();
    Start_Lay_so_luong_request_More_Document();
    startChecking();
}

// Khi Logout (hoặc chưa đăng nhập / chưa được cấp quyền)
function Logout() {
    isAppLoggedIn = false;

    document.getElementById('Page_after_login').classList.add('DisplayNoneST');
    document.getElementById('Login_CreateAccount_Container').classList.remove('DisplayNoneST');
    document.getElementById('Add-new-row-into-More-Document-NEW').classList.remove('DisplayNoneST');
    document.getElementById('filter-tag-in-more-document-container').classList.remove('DisplayNoneST');

    stopTextStyleButtons();
    stopClearFormatOnClick();
    stopColorButtons();
    stopSymbolButtons();
    Stop_Lay_so_luong_request_More_Document();
    if (typeof stopChecking === 'function') {
        stopChecking();
    }
    ClearLoadTagsInMoreDocumentNEW();

    // Khôi phục lại class 'td-can-be-edited' nếu có
    document.querySelectorAll('.td-can-be-edited-locked').forEach(el => {
        el.classList.add('td-can-be-edited');
        el.classList.remove('td-can-be-edited-locked');
    });
}

document.addEventListener('click', function (event) {
    // bấm ra ngoài để ẩn hộp filter tag
    const tagBox = document.getElementById('tag-in-more-document-containter');
    const filterContainer = document.getElementById('filter-tag-in-more-document-container');
    const filterCheckbox = document.getElementById('filter-tag-in-more-document');
    if (tagBox && filterContainer && filterCheckbox &&
        !tagBox.contains(event.target) &&
        !filterContainer.contains(event.target) &&
        !filterCheckbox.contains(event.target)) {
        filterCheckbox.checked = false;
    }
});
