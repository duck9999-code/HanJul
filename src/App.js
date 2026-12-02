








import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { House, Clapperboard, UserRound, Shuffle, Ticket, MonitorPlay, Bookmark, Share2, BarChart3, X, Cat, ThumbsUp, ThumbsDown, Search, KeyRound, LockKeyhole, Clock3, ShieldAlert, Eye, EyeOff, LogOut, Trophy, Globe2, PencilLine } from 'lucide-react';
import './App.css';
import './NewDesign.css';
const API_BASE_URL =
  process.env.NODE_ENV === 'production'
    ? 'https://hanjul-7kss.onrender.com'
    : 'http://localhost:8080';

// 이전 프로젝트에서 저장한 브라우저 데이터를 새 한줄 키로 옮깁니다.
// 기존 계정과 화면 상태가 갑자기 사라지는 것을 방지합니다.
const readRenamedStorage = (newKey, oldKey) => {
  const currentValue = localStorage.getItem(newKey);
  if (currentValue !== null) return currentValue;

  const oldValue = localStorage.getItem(oldKey);
  if (oldValue !== null) {
    localStorage.setItem(newKey, oldValue);
    return oldValue;
  }
  return null;
};
const AUTH_API = axios.create({
  baseURL: `${API_BASE_URL}/api/auth`,
  withCredentials: true
});

const EMAIL_API = axios.create({
  baseURL: `${API_BASE_URL}/api/email`
});

const HANJUL_QUOTES = ["영화는 끝나도, 이야기는 남는다.", "좋은 영화는 마음속에서 다시 상영된다.", "한 장면이 하루를 바꾸기도 한다.", "당신의 한줄이 누군가의 다음 영화가 된다.", "스크린이 꺼져도 감정은 남는다.", "영화의 마지막 장면은 관객의 마음에 있다.", "모든 영화에는 기억할 한순간이 있다.", "오늘의 영화가 내일의 추억이 된다.", "영화는 낯선 삶을 잠시 살아보는 일.", "기억에 남는 건 때로 단 한마디.", "이야기는 엔딩 크레딧 뒤에도 계속된다.", "좋은 대사는 오래도록 곁에 남는다.", "우리는 영화 속에서 또 다른 나를 만난다.", "한 편의 영화, 수많은 해석.", "영화관 밖에서도 이야기는 계속된다.", "작은 감상이 커다란 대화의 시작이 된다.", "어떤 장면은 말보다 오래 남는다.", "당신의 취향은 당신만의 이야기다.", "같은 영화를 보고도 다른 마음을 갖는다.", "오늘의 감상을 한줄에 담아보자."];

function App() {
  // --- 상태 관리 (State) ---
  const [reviews, setReviews] = useState([]);
  const [title, setTitle] = useState('');
  const [movieQuery, setMovieQuery] = useState('');
  const [movieResults, setMovieResults] = useState([]);
  const [movieLoading, setMovieLoading] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);
  useEffect(() => { const id = setInterval(() => setQuoteIndex(i => (i + 1) % HANJUL_QUOTES.length), 7000); return () => clearInterval(id); }, []);
  const [review, setReview] = useState('');
  const submittingRef = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [rating, setRating] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [platform, setPlatform] = useState('🍿 선택 안 함');

  const [isRouletteSpinning, setIsRouletteSpinning] = useState(false);
  const [rouletteTitle, setRouletteTitle] = useState('');
  const [rouletteResult, setRouletteResult] = useState(null);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [watchlist, setWatchlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('hanjul_watchlist') || '[]'); }
    catch { return []; }
  });
  const [watchlistQuery, setWatchlistQuery] = useState('');

  const [commentInputs, setCommentInputs] = useState({});

  const theme = 'dark';

  const [view, setView] = useState(() => {
    return readRenamedStorage('hanjul_currentView', 'panda_currentView') || 'form';
  });

  const [filterMode, setFilterMode] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortType, setSortType] = useState('latest');

  // 유저 정보 저장
  const [users, setUsers] = useState(() => JSON.parse(readRenamedStorage('hanjul_users', 'panda_users')) || []);
  useEffect(() => {
    localStorage.removeItem('hanjul_users');
    localStorage.removeItem('panda_users');
  }, []);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // 인증 모드 확장
  const [authMode, setAuthMode] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [verifiedEmailKey, setVerifiedEmailKey] = useState('');
  useEffect(() => { setVerifiedEmailKey(''); }, [email, verificationCode, authMode]);
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [passwordCheck, setPasswordCheck] = useState('');

  const [findResult, setFindResult] = useState('');

  // 마이페이지용 상태
  const [newNickname, setNewNickname] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordCheck, setNewPasswordCheck] = useState('');

  const [showAccountPassword, setShowAccountPassword] = useState(false);
  const [showAccountPasswordCheck, setShowAccountPasswordCheck] = useState(false);
  useEffect(() => { setShowAccountPassword(false); setShowAccountPasswordCheck(false); }, [view]);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupPasswordCheck, setShowSignupPasswordCheck] = useState(false);

  // 모달 및 토스트 알림 상태
  const [modal, setModal] = useState({ isOpen: false, message: '', type: '', onConfirm: null });
  const [toast, setToast] = useState({ isShow: false, message: '' });

  // --- useEffect 상태 동기화 ---
  useEffect(() => {
    localStorage.setItem('hanjul_isLoggedIn', isLoggedIn);
    localStorage.setItem('hanjul_currentUser', JSON.stringify(currentUser));
    if (!isLoggedIn) setFilterMode('all');
    if (currentUser && !newNickname) {
      setNewNickname(currentUser.nickname);
    }
  }, [isLoggedIn, currentUser]);

  useEffect(() => {
    localStorage.setItem('hanjul_currentView', view);
  }, [view]);

  useEffect(() => { fetchReviews(); }, []);
  useEffect(() => {
    const checkLogin = async () => {
      try {
        const res = await AUTH_API.get('/me');

        setCurrentUser({
          ...res.data,
          id: res.data.username
        });
        setIsLoggedIn(true);
      } catch {
        setCurrentUser(null);
        setIsLoggedIn(false);
      }
    };

    checkLogin();
  }, []);
  useEffect(() => { localStorage.setItem('hanjul_watchlist', JSON.stringify(watchlist)); }, [watchlist]);
  const toggleWatchlist = (movie) => {
    if (!isLoggedIn || !currentUser) { showToast('워치리스트는 로그인 후 이용할 수 있어요.'); return; }
    const key = String(movie.id ?? movie.title);
    setWatchlist(prev => prev.some(m => String(m.id ?? m.title) === key && m.owner === currentUser.id)
      ? prev.filter(m => !(String(m.id ?? m.title) === key && m.owner === currentUser.id))
      : [...prev, { id: movie.id, title: movie.title, poster_path: movie.poster_path || null, owner: currentUser.id }]);
  };
  const isSaved = (movie) => !!currentUser && watchlist.some(m => m.owner === currentUser.id && String(m.id ?? m.title) === String(movie.id ?? movie.title));
  const shareReview = async (item) => {
    const message = `${item.title} · ${item.rating}/5\n“${item.review}”\n— 한줄`;
    try {
      if (navigator.share) await navigator.share({ title: `한줄 | ${item.title}`, text: message });
      else { await navigator.clipboard.writeText(message); showToast('한줄평이 복사되었습니다.'); }
    } catch (error) { if (error.name !== 'AbortError') showToast('공유에 실패했습니다.'); }
  };

  // --- 핸들러 함수들 ---
  const showToast = (msg) => {
    setToast({ isShow: true, message: msg });
    setTimeout(() => setToast({ isShow: false, message: '' }), 2500);
  };

  const openModal = (msg, type, onConfirm = null) => { setModal({ isOpen: true, message: msg, type, onConfirm }); };
  const closeModal = () => { setModal({ isOpen: false, message: '', type: '', onConfirm: null }); };

  // TMDB 영화 검색
  const handleMovieSearch = async () => {
    if (!movieQuery.trim()) {
      showToast('검색할 영화 제목을 입력해 주세요!');
      return;
    }

    setMovieLoading(true);

    try {
      const res = await axios.get(
        `${API_BASE_URL}/api/movies/search`,
        { params: { query: movieQuery.trim() } }
      );

      setMovieResults(res.data.results || []);
    } catch (err) {
      console.error('영화 검색 실패:', err);
      showToast('영화 검색에 실패했어요. 다시 시도해 주세요.');
    } finally {
      setMovieLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/reviews`);
      setReviews(res.data);
    } catch (err) { console.error("데이터 로드 실패:", err); }
  };

  const maskId = (id) => {
    if (!id) return '';
    return id.length <= 2 ? id.substring(0, 1) + '*'.repeat(id.length - 1) : id.substring(0, 2) + '***';
  };

  // 등급: 내 한줄평 개수를 기반으로 등급 배지 텍스트 구하는 함수
  const getHanjulBadge = () => {
    if (!isLoggedIn || !currentUser) return '';
    const myAuthorTag = `${currentUser.nickname}(${maskId(currentUser.id)})`;
    const myReviewCount = reviews.filter(r => r.author === myAuthorTag).length;

    if (myReviewCount >= 500) return '전설의 영화냥';
    if (myReviewCount >= 100) return '시네마 마스터냥';
    if (myReviewCount >= 50) return '영화 박사냥';
    if (myReviewCount >= 20) return '영화 탐험냥';
    return '새싹냥';
  };

  // 필름 슬롯머신: 빠르게 흐르다가 감속하며 최종 작품을 공개
  const handleRandomRecommend = () => {
    if (isRouletteSpinning) return;
    const movies = [...new Map(reviews.filter(r => r.title).map(r => [r.title, r])).values()];
    if (!movies.length) { showToast('아직 추천할 영화가 없어요.'); return; }
    const picked = movies[Math.floor(Math.random() * movies.length)];
    setRouletteResult(null);
    setRouletteTitle('');
    setIsRouletteSpinning(true);
    let step = 0;
    const spin = () => {
      if (step >= 27) {
        setRouletteTitle(picked.title);
        setRouletteResult(picked);
        setIsRouletteSpinning(false);
        return;
      }
      setRouletteTitle(movies[Math.floor(Math.random() * movies.length)].title);
      step += 1;
      setTimeout(spin, 35 + Math.pow(step / 27, 3) * 230);
    };
    spin();
  };

  const handleReviewChange = (e) => {
    if (e.target.value.length > 500) {
      openModal('한줄평은 최대 500자까지만 작성할 수 있습니다!', 'alert');
      return;
    }
    setReview(e.target.value);
  };

  // 리뷰 등록
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !review) return openModal('영화 제목과 한줄평을 모두 입력해주세요!', 'alert');
    if (rating === '') return openModal('티켓 평점을 선택해주세요!', 'alert');
    if (!isLoggedIn) return openModal('한줄평을 등록하려면 로그인이 필요합니다.', 'alert', () => { setView('auth'); setAuthMode('login'); });

    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const finalAuthor = isAnonymous ? '익명 사용자' : `${currentUser.nickname}(${maskId(currentUser.id)})`;

      await axios.post(`${API_BASE_URL}/api/reviews`, {
        title, review, rating: Number(rating), author: finalAuthor, platform,
        likesCount: 0, dislikesCount: 0,
        likeCount: 0, dislikeCount: 0
      });
      setTitle(''); setReview(''); setRating(''); setIsAnonymous(false); setPlatform('🍿 선택 안 함');
      fetchReviews(); showToast('리뷰가 등록되었습니다!'); setView('list');
    } catch (err) {
      console.error('리뷰 등록 실패:', err);
      openModal('리뷰 등록에 실패했습니다.', 'alert');
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  // 좋아요 / 싫어요 처리
  const handleReaction = async (reviewId, type) => {
    if (!isLoggedIn) return openModal('좋아요/싫어요는 로그인이 필요한 기능입니다!', 'alert');

    const reactionKey = `hanjul_react_${currentUser.id}_${reviewId}`;
    const oldReactionKey = `pan${'da'}_react_${currentUser.id}_${reviewId}`;
    if (localStorage.getItem(reactionKey) || localStorage.getItem(oldReactionKey)) {
      return openModal('이 한줄평에는 이미 평가를 남기셨습니다!', 'alert');
    }

    try {
      const targetReview = reviews.find(r => r.id === reviewId);
      const updatedData = { ...targetReview };

      if (type === 'like') {
        if (updatedData.likesCount !== undefined) updatedData.likesCount += 1;
        if (updatedData.likeCount !== undefined) updatedData.likeCount += 1;
      } else {
        if (updatedData.dislikesCount !== undefined) updatedData.dislikesCount += 1;
        if (updatedData.dislikeCount !== undefined) updatedData.dislikeCount += 1;
      }

      await axios.post(`${API_BASE_URL}/api/reviews`, updatedData);
      localStorage.setItem(reactionKey, type);
      fetchReviews();
      showToast(type === 'like' ? ' 좋아요를 눌렀습니다!' : ' 싫어요를 반영했습니다.');
    } catch (err) {
      openModal('평가 반영에 실패했습니다.', 'alert');
    }
  };

  // 댓글 등록
  const handleAddComment = async (reviewId, parentId = null) => {
    const inputKey = parentId ? `reply-${parentId}` : reviewId;
    const commentText = commentInputs[inputKey];

    if (!commentText || !commentText.trim())
      return openModal('댓글 내용을 입력해주세요.', 'alert');

    if (!isLoggedIn)
      return openModal('댓글을 달려면 로그인이 필요합니다.', 'alert');

    const commentAuthor =
      `${currentUser.nickname}(${maskId(currentUser.id)})`;

    try {
      await axios.post(
        `${API_BASE_URL}/api/reviews/${reviewId}/comments`,
        {
          author: commentAuthor,
          text: commentText,
          parentId: parentId
        }
      );

      setCommentInputs(prev => ({ ...prev, [inputKey]: '' }));
      fetchReviews();
      showToast(parentId ? '답글이 등록되었습니다.' : '댓글이 등록되었습니다.');
    } catch (err) {
      showToast('댓글 저장에 실패했습니다. 다시 시도해 주세요.');
    }
  };

  // 로그인
  // 로그인
  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await AUTH_API.post('/login', {
        username,
        password
      });

      const user = {
        ...res.data,
        id: res.data.username
      };

      setIsLoggedIn(true);
      setCurrentUser(user);
      setNewNickname(user.nickname);

      showToast(`${user.nickname}님 환영합니다!`);
      setView('form');
      setUsername('');
      setPassword('');
      setShowLoginPassword(false);

    } catch (err) {
      console.error('로그인 실패:', err);
      openModal('아이디 또는 비밀번호가 일치하지 않습니다.', 'alert');
    }
  };

  // 로그아웃
  const handleLogout = async () => {
    try {
      await AUTH_API.post('/logout');

      setIsLoggedIn(false);
      setCurrentUser(null);
      setUsername('');
      setPassword('');
      setNewNickname('');

      showToast('로그아웃 되었습니다.');
      setView('form');
    } catch (err) {
      console.error('로그아웃 실패:', err);
      showToast('로그아웃에 실패했습니다. 다시 시도해 주세요.');
    }
  };

  // 이메일 인증번호 발송
  const handleSendEmailCode = async () => {
    if (!email.trim()) {
      return openModal('이메일을 먼저 입력해 주세요.', 'alert');
    }

    try {
      setVerifiedEmailKey('');
      await EMAIL_API.post('/send', {
        email: email.trim()
      });

      openModal('인증번호를 이메일로 발송했어요!', 'alert');
    } catch (err) {
      console.error('인증번호 발송 실패:', err);
      openModal('인증번호 발송에 실패했어요.', 'alert');
    }
  };

  // 이메일 인증번호 확인
  const handleVerifyEmailCode = async () => {
    if (!email.trim() || !verificationCode.trim()) {
      return openModal('이메일과 인증번호를 입력해 주세요.', 'alert');
    }

    try {
      await EMAIL_API.post('/verify', {
        email: email.trim(),
        code: verificationCode.trim()
      });

      setVerifiedEmailKey(`${email.trim()}|${verificationCode.trim()}`);
      openModal('이메일 인증에 성공했어요!', 'alert');
    } catch (err) {
      console.error('이메일 인증 실패:', err);
      openModal('인증번호가 틀렸거나 유효시간이 지났어요.', 'alert');
    }
  };

  // 회원가입
  // 회원가입
  const handleSignup = async (e) => {
    e.preventDefault();

    if (password !== passwordCheck) {
      return openModal('비밀번호가 일치하지 않습니다.', 'alert');
    }

    try {
      await AUTH_API.post('/signup', {
        username,
        password,
        nickname,
        email
      });

      setVerifiedEmailKey('');
      openModal('회원가입이 완료되었습니다! 로그인해 주세요.', 'alert', () => {
        setAuthMode('login');
        setPassword('');
        setPasswordCheck('');
        setNickname('');
        setEmail('');
        setVerificationCode('');
        setShowSignupPassword(false);
        setShowSignupPasswordCheck(false);
      });

    } catch (err) {
      console.error('회원가입 실패:', err);

      if (err.response?.status === 409) {
        openModal(
          '이미 사용 중인 아이디, 이메일 또는 닉네임입니다.',
          'alert'
        );
      } else if (err.response?.status === 400) {
        openModal(
          '입력 정보를 확인하고 이메일 인증을 완료해 주세요.',
          'alert'
        );
      } else {
        openModal('회원가입에 실패했습니다.', 'alert');
      }
    }
  };

  // 계정 복구용 이메일 인증번호 발송
  const handleSendRecoveryCode = async () => {
    if (!email.trim()) {
      return openModal('이메일을 입력해 주세요.', 'alert');
    }

    try {
      await EMAIL_API.post('/recovery/send', {
        email: email.trim()
      });

      setVerificationCode('');
      setFindResult('');
      openModal('인증번호를 이메일로 발송했어요!', 'alert');
    } catch (err) {
      openModal('인증번호 발송에 실패했습니다.', 'alert');
    }
  };

  // 아이디 찾기
  const handleFindId = async (e) => {
    e.preventDefault();
    setFindResult('');

    try {
      const res = await AUTH_API.post('/recovery/find-id', {
        email: email.trim(),
        code: verificationCode.trim()
      });

      setFindResult(`가입하신 아이디는 ${res.data.username} 입니다.`);
      setVerificationCode('');
    } catch (err) {
      openModal(
        '이메일과 인증번호를 다시 확인해 주세요.',
        'alert'
      );
    }
  };

  // 비밀번호 재설정
  const handleFindPw = async (e) => {
    e.preventDefault();
    setFindResult('');

    if (newPassword.length < 8) {
      return openModal('비밀번호는 8자 이상 입력해 주세요.', 'alert');
    }

    if (newPassword !== newPasswordCheck) {
      return openModal('비밀번호가 일치하지 않습니다.', 'alert');
    }

    try {
      await AUTH_API.post('/recovery/reset-password', {
        email: email.trim(),
        code: verificationCode.trim(),
        newPassword: newPassword
      });

      setNewPassword('');
      setNewPasswordCheck('');
      setVerificationCode('');
      setPassword('');
      setEmail('');
      setFindResult('');
      setAuthMode('login');

      openModal('비밀번호가 변경되었습니다. 다시 로그인해 주세요!', 'alert');
    } catch (err) {
      openModal(
        '비밀번호 변경에 실패했습니다. 입력 정보를 확인해 주세요.',
        'alert'
      );
    }
  };

  // 마이페이지 - 닉네임 변경 처리 로직 (30일 제한)
  const handleChangeNickname = (e) => {
    e.preventDefault();
    if (!newNickname.trim()) return openModal('새로운 닉네임을 입력해주세요.', 'alert');
    if (newNickname.trim() === currentUser.nickname) return openModal('현재와 동일한 닉네임입니다.', 'alert');

    if (users.find(u => u.id !== currentUser.id && u.nickname === newNickname.trim())) {
      return openModal('이미 사용 중인 다른 사용자의 닉네임입니다.', 'alert');
    }

    const now = Date.now();
    const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

    if (currentUser.lastNicknameChangeDate) {
      const timePassed = now - currentUser.lastNicknameChangeDate;
      if (timePassed < THIRTY_DAYS_MS) {
        const remainingDays = Math.ceil((THIRTY_DAYS_MS - timePassed) / (24 * 60 * 60 * 1000));
        return openModal(` 닉네임은 30일에 한 번만 변경할 수 있습니다!\n\n 다시 바꾸려면 앞으로 [ 약 ${remainingDays}일 ] 더 기다려야 합니다.`, 'alert');
      }
    }

    const updatedUser = {
      ...currentUser,
      nickname: newNickname.trim(),
      lastNicknameChangeDate: now
    };

    setUsers(users.map(u => u.id === currentUser.id ? updatedUser : u));
    setCurrentUser(updatedUser);
    openModal('닉네임이 성공적으로 변경되었습니다! 앞으로 30일간 유지됩니다. ', 'alert');
  };

  // 마이페이지 - 비밀번호 변경
  const handleChangePassword = (e) => {
    e.preventDefault();
    if (newPassword !== newPasswordCheck) return openModal('새 비밀번호가 서로 일치하지 않습니다.', 'alert');
    if (!newPassword) return openModal('새로운 비밀번호를 입력해주세요.', 'alert');

    const updatedUsers = users.map(u => u.id === currentUser.id ? { ...u, pw: newPassword } : u);
    setUsers(updatedUsers);
    setCurrentUser({ ...currentUser, pw: newPassword });
    setNewPassword(''); setNewPasswordCheck('');
    openModal('비밀번호가 성공적으로 변경되었습니다! ', 'alert');
  };

  // 마이페이지 - 회원 탈퇴 로직
  const handleWithdrawal = () => {
    openModal('이 브라우저의 계정 정보를 삭제할까요?\n서버에 작성된 리뷰는 삭제되지 않습니다.', 'confirm', () => {
      const updatedUsers = users.filter(u => u.id !== currentUser.id);
      setUsers(updatedUsers);
      setIsLoggedIn(false);
      setCurrentUser(null);
      setNewNickname('');
      setWatchlist(prev => prev.filter(m => m.owner !== currentUser.id));
      showToast('이 브라우저의 계정 정보가 삭제되었습니다. 서버 리뷰는 남아 있습니다.');
      setView('form');
    });
  };

  const handleDeleteTrigger = (id) => {
    openModal('이 리뷰를 정말 삭제하시겠습니까?', 'confirm', async () => {
      try { await axios.delete(`${API_BASE_URL}/api/reviews/${id}`); fetchReviews(); showToast('리뷰가 삭제되었습니다.'); }
      catch (err) { openModal('리뷰 삭제에 실패했습니다.', 'alert'); }
    });
  };

  const renderRating = (num) => <><Ticket size={17} strokeWidth={1.8} aria-hidden="true" /> {num ?? '-'} / 5</>;

  const getProcessedReviews = () => {
    let result = [...reviews];

    if (filterMode === 'mine' && isLoggedIn && currentUser) {
      const myAuthorTag = `${currentUser.nickname}(${maskId(currentUser.id)})`;
      result = result.filter(r => r.author === myAuthorTag);
    }

    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(r =>
        (r.title && r.title.toLowerCase().includes(query)) ||
        (r.author && r.author.toLowerCase().includes(query))
      );
    }

    if (sortType === 'latest') {
      result.sort((a, b) => b.id - a.id);
    } else if (sortType === 'likes') {
      result.sort((a, b) => (b.likesCount || b.likeCount || 0) - (a.likesCount || a.likeCount || 0));
    } else if (sortType === 'dislikes') {
      result.sort((a, b) => (b.dislikesCount || b.dislikeCount || 0) - (a.dislikesCount || a.dislikeCount || 0));
    } else if (['5', '4', '3', '2', '1'].includes(sortType)) {
      result = result.filter(r => r.rating === Number(sortType)).sort((a, b) => b.id - a.id);
    }

    return result;
  };

  const displayedReviews = getProcessedReviews();

  const getTopHanjulReviews = () => {
    return [...reviews]
      .filter(r => (r.likesCount > 0 || r.likeCount > 0))
      .sort((a, b) => (b.likesCount || b.likeCount || 0) - (a.likesCount || a.likeCount || 0))
      .slice(0, 3);
  };
  const topReviews = getTopHanjulReviews();

  return (
    <div className={`hanjul-body${view === 'auth' ? ' hanjul-auth-view' : ''}`} data-theme={theme}>
      <div className="hanjul-container">

        {view === 'auth' ? (
          <button type="button" className="auth-brand" onClick={() => setView('form')} aria-label="한줄 홈으로 이동">
            <Cat size={34} strokeWidth={1.7} /> <span>한줄</span>
          </button>
        ) : (
          <>
            {/* 상단 헤더 */}
            <header className="hanjul-header">
              <div className="hanjul-mascot">
                <img
                  src="/hanjul-logo.png"
                  alt="한줄 공식 로고"
                  style={{
                    width: '48px',
                    height: '48px',
                    objectFit: 'contain'
                  }}
                />
              </div>
              <div className="logo-wrapper" onClick={() => setView('form')} style={{ cursor: 'pointer' }}>
                <h1 className="hanjul-title">한줄</h1>
              </div>
              <p className="hanjul-subtitle">영화는 끝나도, 이야기는 남는다.</p>

              {isLoggedIn && currentUser ? (
                <div className="auth-status-container">
                  <span className="user-badge" onClick={() => setView('mypage')} style={{ cursor: 'pointer', textDecoration: 'none' }}>
                    {/*  1번 변경: 마이페이지 링크 옆에 실시간 등급 배지 노출 */}
                    <img
                      src="/hanjul-mascot.png"
                      alt=""
                      className="hanjul-rank-cat"
                      style={{
                        width: '34px',
                        height: '34px',
                        objectFit: 'contain',
                        flexShrink: 0
                      }}
                    />
                    <span style={{
                      fontSize: '14px',
                      fontWeight: 600,
                      fontFamily: 'inherit',
                      color: 'var(--text)',
                      whiteSpace: 'nowrap'
                    }}>
                      마이페이지
                    </span>

                    <span style={{ fontSize: '18px', color: '#999' }}>
                      ›
                    </span>
                  </span>
                  <button onClick={handleLogout} className="logout-btn">로그아웃 </button>
                </div>
              ) : (
                <div className="auth-status-container">
                  <button onClick={() => { setView('auth'); setAuthMode('login'); setFindResult(''); }} className="login-nav-btn">로그인 하러가기</button>
                </div>
              )}
            </header>

            {/* 헤더 아래 별도 메뉴 */}
            <nav className="hanjul-menu" aria-label="주요 메뉴">
              <button type="button" className={view === 'form' ? 'active' : ''} onClick={() => setView('form')}><House size={17} /><span>홈</span></button>
              <button
                type="button"
                className={view === 'list' ? 'active' : ''}
                onClick={() => setView('list')}
              >
                <Clapperboard size={17} />
                <span>한줄평 모아보기</span>
              </button>


              <button
                type="button"
                className={view === 'random' ? 'active' : ''}
                onClick={() => setView('random')}
              >
                <Shuffle size={17} />
                <span>랜덤 영화</span>
              </button>

              <button type="button" className={view === 'watchlist' ? 'active' : ''} onClick={() => setView('watchlist')}><Bookmark size={17} /><span>보고 싶어요</span></button>
              <button type="button" className={view === 'stats' ? 'active' : ''} onClick={() => setView('stats')}><BarChart3 size={17} /><span>나의 기록</span></button>
            </nav>

            <section className="hanjul-quote-panel" aria-label="한줄 시네마 문구">
              <span className="hanjul-quote-label">HANJUL · CINEMA NOTES</span>
              <p key={quoteIndex} className="hanjul-quote-text">“{HANJUL_QUOTES[quoteIndex]}”</p>
              <div className="hanjul-quote-controls">
                <span>{String(quoteIndex + 1).padStart(2, '0')} / {HANJUL_QUOTES.length}</span>
                <button type="button" onClick={() => setQuoteIndex(i => (i + 1) % HANJUL_QUOTES.length)} aria-label="다음 문구">다음 문구 →</button>
              </div>
            </section>

          </>
        )}

        {/* 리뷰 작성 폼 */}
        {view === 'form' && (
          <div>

            {/* 영화 검색창 */}
            <div className="magazine-intro">
              <span className="magazine-eyebrow">HANJUL · CINEMA JOURNAL</span>
              <h2>영화의 여운을, 한줄로.</h2>
              <p>당신의 영화 이야기를 기록해 보세요.</p>
            </div>

            <div className="movie-search">
              <input
                type="text"
                placeholder="어떤 영화를 찾고 있나요?"
                value={movieQuery}
                onChange={(e) => setMovieQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleMovieSearch();
                }}
              />

              <button
                type="button"
                onClick={handleMovieSearch}
                disabled={movieLoading}
              >
                {movieLoading ? '검색 중...' : '영화 검색'}
              </button>
            </div>

            {movieResults.length > 0 && (
              <>
                <p className="movie-results-count">검색 결과 {movieResults.length}개</p>
                <div className="movie-results">
                  {movieResults.map((movie) => (
                    <div key={movie.id} className="movie-result-card">
                      {movie.poster_path && (
                        <img
                          src={`https://image.tmdb.org/t/p/w200${movie.poster_path}`}
                          alt={movie.title}
                        />
                      )}
                      <div>
                        <strong>{movie.title}</strong>
                        <p>{movie.release_date?.slice(0, 4)}</p>
                        <button
                          type="button"
                          className="movie-select-btn"
                          onClick={() => {
                            setTitle(movie.title);
                            setMovieResults([]);
                            setMovieQuery('');
                          }}
                        >
                          이 영화 선택
                        </button>
                        <button type="button" className="watchlist-btn" onClick={() => toggleWatchlist(movie)}>
                          <Bookmark size={15} fill={isSaved(movie) ? 'currentColor' : 'none'} /> {isSaved(movie) ? '저장됨' : '보고 싶어요'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            <section className="hanjul-card">
              <div className="review-form-heading">
                <span>YOUR CINEMA DIARY</span>
                <h3>당신의 한줄을 남겨주세요.</h3>
                <p>기억하고 싶은 영화의 순간을 기록해 보세요.</p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">MOVIE TITLE</label>
                  <input type="text" placeholder="리뷰할 영화 제목을 적어주세요!" value={title} onChange={(e) => setTitle(e.target.value)} className="hanjul-input" />
                </div>

                <div className="form-group">

                  <label className="form-label">WHERE DID YOU WATCH?</label>

                  <div className="platform-sections">
                    {[
                      {
                        category: '극장',
                        items: [
                          { name: 'CGV', value: 'CGV' },
                          { name: '메가박스', value: '메가박스' },
                          { name: '롯데시네마', value: '롯데시네마' }
                        ]
                      },
                      {
                        category: 'OTT',
                        items: [
                          { name: '넷플릭스', value: '넷플릭스 (Netflix)' },
                          { name: '티빙', value: '티빙 (Tving)' },
                          { name: '디즈니+', value: '디즈니+ (Disney+)' },
                          { name: '왓챠', value: '왓챠 (Watcha)' },
                          { name: '쿠팡플레이', value: '쿠팡플레이' },
                          { name: '웨이브', value: '웨이브' },
                          { name: 'Apple TV', value: 'Apple TV' },
                          { name: '프라임 비디오', value: '아마존 프라임 비디오' },
                          { name: '유튜브', value: '유튜브' }
                        ]
                      },
                      {
                        category: '기타',
                        items: [
                          { name: '기타 OTT', value: '기타 OTT' },
                          { name: '기타 관람 장소', value: '기타 관람 장소' }
                        ]
                      }
                    ].map((group) => (
                      <div className="platform-group" key={group.category}>
                        <h4 className="platform-group-title">{group.category}</h4>

                        <div className="platform-grid">
                          {group.items.map((item) => (
                            <button
                              key={item.name}
                              type="button"
                              className={`platform-card ${platform === item.value ? 'selected' : ''
                                }`}
                              onClick={() => setPlatform(item.value)}
                            >
                              {({
                                'CGV': 'cgv.svg',
                                '메가박스': 'megabox.svg',
                                '롯데시네마': 'lotte-cinema.svg',
                                '넷플릭스': 'netflix.svg',
                                '티빙': 'tving.svg',
                                '디즈니+': 'disney.svg',
                                '왓챠': 'watcha.svg',
                                '쿠팡플레이': 'coupang-play.svg',
                                '웨이브': 'wavve.svg',
                                'Apple TV': 'apple-tv.svg',
                                '프라임 비디오': 'prime-video.svg',
                                '유튜브': 'youtube.svg'
                              }[item.name]) && (
                                  <img
                                    src={`/platform-logos/${{
                                      'CGV': 'cgv.svg',
                                      '메가박스': 'megabox.svg',
                                      '롯데시네마': 'lotte-cinema.svg',
                                      '넷플릭스': 'netflix.svg',
                                      '티빙': 'tving.svg',
                                      '디즈니+': 'disney.svg',
                                      '왓챠': 'watcha.svg',
                                      '쿠팡플레이': 'coupang-play.svg',
                                      '웨이브': 'wavve.svg',
                                      'Apple TV': 'apple-tv.svg',
                                      '프라임 비디오': 'prime-video.svg',
                                      '유튜브': 'youtube.svg'
                                    }[item.name]}`}
                                    alt=""
                                    className="platform-logo"
                                  />
                                )}

                              {item.name === '기타 OTT' && (
                                <MonitorPlay
                                  size={40}
                                  strokeWidth={1.8}
                                  color="#ffffff"
                                />
                              )}

                              {item.name === '기타 관람 장소' && (
                                <Ticket size={40} strokeWidth={1.8} color="#ffffff" />
                              )}

                              <span>{item.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">YOUR RATING · 나의 평점</label>

                  <div className="ticket-rating">
                    {[1, 2, 3, 4, 5].map((score) => (
                      <div
                        key={score}
                        className="ticket-button"
                        style={{ position: 'relative', width: 40, height: 40 }}
                      >
                        <div
                          style={{
                            position: 'absolute',
                            top: 4,
                            left: 4,
                            width: 32,
                            height: 32,
                            pointerEvents: 'none'
                          }}
                        >
                          <Ticket
                            size={32}
                            strokeWidth={1.8}
                            color="var(--muted)"
                            style={{ opacity: 0.35 }}
                          />

                          <div
                            style={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              width:
                                Number(rating) >= score
                                  ? '100%'
                                  : Number(rating) >= score - 0.5
                                    ? '50%'
                                    : '0%',
                              height: '100%',
                              overflow: 'hidden'
                            }}
                          >
                            <Ticket
                              size={32}
                              strokeWidth={1.8}
                              color="var(--accent)"
                              style={{ maxWidth: 'none' }}
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          aria-label={`${score - 0.5}점`}
                          onClick={() => setRating(String(score - 0.5))}
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '50%',
                            height: '100%',
                            border: 'none',
                            background: 'transparent',
                            cursor: 'pointer'
                          }}
                        />

                        <button
                          type="button"
                          aria-label={`${score}점`}
                          onClick={() => setRating(String(score))}
                          style={{
                            position: 'absolute',
                            top: 0,
                            right: 0,
                            width: '50%',
                            height: '100%',
                            border: 'none',
                            background: 'transparent',
                            cursor: 'pointer'
                          }}
                        />
                      </div>
                    ))}
                  </div>

                  <p className="rating-description">
                    {rating && <strong>{rating} / 5 · </strong>}
                    {({
                      0.5: '많이 아쉬웠어요',
                      1: '실망이에요 웅..',
                      1.5: '조금 실망했어요',
                      2: '살짝 아쉬워요',
                      2.5: '아쉬움이 남아요',
                      3: '평범하고 볼만해요',
                      3.5: '꽤 재미있었어요!',
                      4: '완전 추천해요!',
                      4.5: '정말 좋았어요!',
                      5: '인생 명작이에요!'
                    })[rating] || '티켓을 눌러 평점을 남겨주세요'}
                  </p>
                </div>

                <div className="form-group" style={{ position: 'relative' }}>
                  <label className="form-label">ONE LINE CRITIQUE</label>
                  <input type="text" placeholder="영화에 대한 톡톡 튀는 한줄평을 남겨주세요." value={review} onChange={handleReviewChange} className="hanjul-input" />
                  <span className="char-counter">{review.length} / 500</span>
                </div>

                <div className="form-group checkbox-group">
                  <label className="checkbox-label anonymous-option">
                    <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} className="hanjul-checkbox" />
                    <UserRound size={19} strokeWidth={1.7} aria-hidden="true" />
                    <span className="anonymous-copy"><strong>익명으로 작성하기</strong><small>리뷰에 닉네임을 표시하지 않습니다.</small></span>
                  </label>
                </div>

                <button type="submit" id="review-submit-btn" className="hanjul-btn" disabled={isSubmitting}>{isSubmitting ? '등록 중...' : '리뷰 등록하기'}</button>
              </form>
              <div className="nav-wrapper"><span onClick={() => setView('list')} className="hanjul-nav-btn">다른 사람들의 리뷰 보러가기 →</span></div>
            </section>

          </div>
        )}

        {view === 'random' && (
          <div>
            <section id="roulette-section" className="hanjul-card text-center" style={{ marginTop: '20px', border: '1px solid var(--border)', background: 'var(--surface)' }}>

              <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem', color: 'var(--accent)' }}>
                <Shuffle size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
                오늘 어떤 영화 볼지 고민되시나요? </h3>
              <p style={{ margin: '0 0 15px 0', fontSize: '0.9rem', color: '#aaa' }}>한줄 사용자들이 직접 남긴 보물 같은 한줄평 중 하나를 무작위로 뽑아드려요!</p>

              <div className={`film-reel ${isRouletteSpinning ? 'is-spinning' : ''}`} aria-live="polite">
                <div className="film-perforations" aria-hidden="true" />
                <div className="film-window">
                  <span className="film-eyebrow">{isRouletteSpinning ? 'NOW SELECTING' : rouletteResult ? 'TONIGHT’S PICK' : 'HANJUL RANDOM PICK'}</span>
                  <strong key={rouletteTitle} className="film-movie-title">{rouletteTitle || '오늘의 영화는?'}</strong>
                </div>
                <div className="film-perforations" aria-hidden="true" />
              </div>
              {rouletteResult && !isRouletteSpinning && (
                <div className="film-result">
                  <span>티켓 평점 {rouletteResult.rating} / 5</span>
                  <p>“{rouletteResult.review}”</p>
                  <span>by {rouletteResult.author}</span>
                </div>
              )}
              <button
                onClick={handleRandomRecommend}
                disabled={isRouletteSpinning}
                className={`hanjul-btn ${isRouletteSpinning ? 'roulette-spinning' : ''}`}
                style={{
                  background: 'var(--accent)',
                  color: '#ffffff',
                  maxWidth: '300px',
                  margin: '0 auto'
                }}
              >
                <Shuffle size={18} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
                {isRouletteSpinning ? '영화 고르는 중...' : '오늘의 영화 뽑기'}
              </button>
            </section>
          </div>
        )}

        {/* 2️⃣ 인증(로그인 / 회원가입 등) */}
        {view === 'auth' && (
          <section className="hanjul-card auth-card auth-polished">
            <style>{`
.auth-polished { max-width: 560px !important; margin: 28px auto !important; padding: clamp(20px, 4vw, 40px) !important; box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Noto Sans KR", "Apple SD Gothic Neo", sans-serif; }
.auth-polished .form-group { margin-bottom: 18px; }
.auth-polished .auth-form-title { margin: 22px 0 10px; font-size: 24px; }
.auth-polished form > p { color: #a1a1aa; font-size: 14px; line-height: 1.6; margin: 0 0 24px; }
.auth-polished .auth-code-row { display: flex; gap: 9px; align-items: stretch; }
.auth-polished .auth-code-row .hanjul-input { flex: 1 1 0; min-width: 0; width: 0 !important; margin: 0 !important; box-sizing: border-box; }
.auth-polished .auth-code-action { flex: 0 0 auto; border: 1px solid #ff474d; border-radius: 9px; color: #ff7378; background: transparent; padding: 0 14px; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; }
.auth-polished .auth-code-action:hover { background: rgba(255,71,77,.12); }
.auth-polished .auth-code-action:focus-visible, .auth-polished .hanjul-nav-btn:focus-visible { outline: 2px solid #ff474d; outline-offset: 3px; }
.auth-polished .auth-code-hint, .auth-polished .auth-code-success { margin: 8px 0 0; font-size: 12px; line-height: 1.5; color: #a1a1aa; }
.auth-polished .auth-code-success { color: #34d399; }
.auth-polished .nav-wrapper, .auth-polished .find-links-container { text-align: center; margin: 18px 0 0; font-family: inherit; font-size: 13px; color: #92929a; }
.auth-polished .hanjul-nav-btn, .auth-polished .find-links-container span { font-family: inherit !important; font-size: 13px !important; font-weight: 500 !important; color: #a1a1aa !important; text-decoration: none !important; cursor: pointer; background: transparent !important; border: 0 !important; }
.auth-polished .hanjul-nav-btn:hover, .auth-polished .find-links-container span:hover { color: #ff7378 !important; }
.auth-polished .hanjul-btn { border-radius: 10px; }
@media (max-width: 420px) { .auth-polished .auth-code-action { padding: 0 9px; font-size: 12px; } }
            `}</style>
            <div className="auth-tabs">
              <span className={`auth-tab ${authMode === 'login' ? 'active' : ''}`} onClick={() => { setAuthMode('login'); setFindResult(''); }}>로그인</span>
              <span className={`auth-tab ${authMode === 'signup' ? 'active' : ''}`} onClick={() => { setAuthMode('signup'); setFindResult(''); }}>회원가입</span>
            </div>

            {authMode === 'login' && (
              <form onSubmit={handleLogin}>
                <div className="form-group"><label className="form-label">ID</label><input type="text" placeholder="아이디를 입력하세요." value={username} onChange={(e) => setUsername(e.target.value)} className="hanjul-input" required /></div>
                <div className="form-group" style={{ position: 'relative' }}>
                  <label className="form-label">PASSWORD</label>
                  <input
                    type={showLoginPassword ? "text" : "password"}
                    placeholder="비밀번호를 입력하세요."
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="hanjul-input"
                    required
                  />
                  <button
                    type="button"
                    className="pwd-toggle-btn"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    aria-label={showLoginPassword ? "비밀번호 숨기기" : "비밀번호 표시"}
                  >
                    {showLoginPassword ? (
                      <EyeOff size={19} strokeWidth={1.8} color="#9ca3af" />
                    ) : (
                      <Eye size={19} strokeWidth={1.8} color="#9ca3af" />
                    )}
                  </button>
                </div>                <button type="submit" className="hanjul-btn">로그인</button>

                <div className="find-links-container">
                  <span onClick={() => { setAuthMode('findId'); setFindResult(''); setNickname(''); }}>아이디 찾기 </span> |
                  <span onClick={() => { setAuthMode('findPw'); setFindResult(''); setUsername(''); }}>비밀번호 찾기 </span>
                </div>
              </form>
            )}

            {authMode === 'signup' && (
              <form onSubmit={handleSignup}>
                <div className="form-group"><label className="form-label">NICKNAME</label><input type="text" placeholder="커뮤니티에서 사용할 닉네임을 적어주세요." value={nickname} onChange={(e) => setNickname(e.target.value)} className="hanjul-input" required /></div>
                <div className="form-group"><label className="form-label">CREATE ID</label><input type="text" placeholder="새로운 아이디를 입력하세요." value={username} onChange={(e) => setUsername(e.target.value)} className="hanjul-input" required /></div>
                <div className="form-group">
                  <label className="form-label">EMAIL</label>
                  <div className="auth-code-row">
                    <input
                      type="email"
                      placeholder="이메일을 입력하세요."
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="hanjul-input"
                      required
                    />
                    <button type="button" className="auth-code-action" onClick={handleSendEmailCode}>인증번호 발송</button>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">EMAIL VERIFICATION CODE</label>
                  <div className="auth-code-row">
                    <input
                      type="text"
                      placeholder="이메일로 받은 6자리 인증번호"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      maxLength={6}
                      inputMode="numeric"
                      className="hanjul-input"
                    />
                    <button type="button" className="auth-code-action" onClick={handleVerifyEmailCode}>인증 확인</button>
                  </div>
                  {verifiedEmailKey && verifiedEmailKey === `${email.trim()}|${verificationCode.trim()}` ? (
                    <p className="auth-code-success" role="status"><span aria-hidden="true">✓</span> 이메일 인증이 완료되었습니다.</p>
                  ) : <p className="auth-code-hint">인증번호는 발송 후 5분간 유효합니다.</p>}
                </div>


                <div className="form-group" style={{ position: 'relative' }}>
                  <label className="form-label">CREATE PASSWORD</label>
                  <input type={showSignupPassword ? "text" : "password"} placeholder="새로운 비밀번호를 입력하세요." value={password} onChange={e => setPassword(e.target.value)} className="hanjul-input" autoComplete="new-password" required />
                  <button type="button" className="pwd-toggle-btn" onClick={() => setShowSignupPassword(!showSignupPassword)} aria-label={showSignupPassword ? "비밀번호 숨기기" : "비밀번호 표시"}>
                    {showSignupPassword ? <EyeOff size={19} strokeWidth={1.8} /> : <Eye size={19} strokeWidth={1.8} />}
                  </button>
                </div>

                <div className="form-group" style={{ position: 'relative' }}>
                  <label className="form-label">CREATE PASSWORD CHECK</label>
                  <input
                    type={showSignupPasswordCheck ? "text" : "password"}
                    placeholder="비밀번호를 한번 더 입력하세요."
                    value={passwordCheck}
                    onChange={(e) => setPasswordCheck(e.target.value)}
                    className="hanjul-input"
                    required
                  />
                  <button
                    type="button"
                    className="pwd-toggle-btn"
                    onClick={() => setShowSignupPasswordCheck(!showSignupPasswordCheck)}
                    aria-label={showSignupPasswordCheck ? "비밀번호 숨기기" : "비밀번호 표시"}
                  >
                    {showSignupPasswordCheck ? (
                      <EyeOff size={19} strokeWidth={1.8} color="#9ca3af" />
                    ) : (
                      <Eye size={19} strokeWidth={1.8} color="#9ca3af" />
                    )}
                  </button>
                </div>

                <button type="submit" className="hanjul-btn signup-btn">가입 완료하기</button>
              </form>
            )}

            {authMode === 'findId' && (
              <form onSubmit={handleFindId}>
                <h3 className="auth-form-title">아이디 찾기</h3>

                <p>가입할 때 등록한 이메일로 아이디를 찾을 수 있습니다.</p>

                <div className="form-group">
                  <label className="form-label">EMAIL</label>
                  <div className="auth-code-row">
                    <input
                      type="email"
                      placeholder="가입한 이메일을 입력하세요."
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="hanjul-input"
                      required
                    />
                    <button type="button" className="auth-code-action" onClick={handleSendRecoveryCode}>인증번호 발송</button>
                  </div>
                </div>



                <div className="form-group">
                  <label className="form-label">VERIFICATION CODE</label>
                  <input
                    type="text"
                    placeholder="6자리 인증번호"
                    value={verificationCode}
                    onChange={e => setVerificationCode(e.target.value)}
                    maxLength={6}
                    pattern="[0-9]{6}"
                    inputMode="numeric"
                    className="hanjul-input"
                    required
                  />
                  <p className="auth-code-hint">인증번호는 발송 후 5분간 유효합니다.</p>
                </div>

                <button type="submit" className="hanjul-btn">
                  아이디 확인
                </button>

                {findResult && (
                  <div className="find-result-box">{findResult}</div>
                )}

                <div className="nav-wrapper">
                  <span
                    className="hanjul-nav-btn"
                    onClick={() => {
                      setAuthMode('login');
                      setFindResult('');
                      setVerificationCode('');
                    }}
                  >
                    로그인 화면으로 돌아가기
                  </span>
                </div>
              </form>
            )}

            {authMode === 'findPw' && (
              <form onSubmit={handleFindPw}>
                <h3 className="auth-form-title">비밀번호 재설정</h3>

                <p>이메일 인증을 통해 새로운 비밀번호를 설정하세요.</p>

                <div className="form-group">
                  <label className="form-label">EMAIL</label>
                  <div className="auth-code-row">
                    <input
                      type="email"
                      placeholder="가입한 이메일을 입력하세요."
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="hanjul-input"
                      required
                    />
                    <button type="button" className="auth-code-action" onClick={handleSendRecoveryCode}>인증번호 발송</button>
                  </div>
                </div>



                <div className="form-group">
                  <label className="form-label">VERIFICATION CODE</label>
                  <input
                    type="text"
                    placeholder="6자리 인증번호"
                    value={verificationCode}
                    onChange={e => setVerificationCode(e.target.value)}
                    maxLength={6}
                    pattern="[0-9]{6}"
                    inputMode="numeric"
                    className="hanjul-input"
                    required
                  />
                  <p className="auth-code-hint">인증번호는 발송 후 5분간 유효합니다.</p>
                </div>

                <div className="form-group">
                  <label className="form-label">NEW PASSWORD</label>
                  <input
                    type="password"
                    placeholder="새 비밀번호 (8자 이상)"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="hanjul-input"
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">PASSWORD CHECK</label>
                  <input
                    type="password"
                    placeholder="새 비밀번호 확인"
                    value={newPasswordCheck}
                    onChange={e => setNewPasswordCheck(e.target.value)}
                    className="hanjul-input"
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </div>

                <button type="submit" className="hanjul-btn">
                  비밀번호 변경
                </button>

                <div className="nav-wrapper">
                  <span
                    className="hanjul-nav-btn"
                    onClick={() => {
                      setAuthMode('login');
                      setFindResult('');
                      setVerificationCode('');
                      setNewPassword('');
                      setNewPasswordCheck('');
                    }}
                  >
                    로그인 화면으로 돌아가기
                  </span>
                </div>
              </form>
            )}

            <div className="nav-wrapper"><span onClick={() => setView('form')} className="hanjul-nav-btn back-btn">← 홈으로 돌아가기</span></div>
          </section>
        )}

        {/* 3️⃣ 마이페이지 화면 */}
        {view === 'mypage' && isLoggedIn && currentUser && (
          <section className="hanjul-card mypage-card account-settings">
            <header className="account-heading">
              <span>MY ACCOUNT</span>
              <h2>계정 설정</h2>
              <p>프로필 및 계정 정보를 관리하세요.</p>
            </header>
            <div className="account-panel">
              <h3><UserRound size={20} /> 프로필 관리</h3>
              <div className="account-profile">
                <img src="/hanjul-mascot.png" alt="" />
                <div><strong>{currentUser.nickname}</strong><p>{getHanjulBadge()}</p></div>
              </div>
              <dl className="account-details">
                <div><dt>아이디</dt><dd>{currentUser.id}</dd></div>
                <div><dt>최근 닉네임 변경</dt><dd>{currentUser.lastNicknameChangeDate ? new Date(currentUser.lastNicknameChangeDate).toLocaleDateString() : '변경 이력 없음'}</dd></div>
              </dl>
              <form onSubmit={handleChangeNickname}>
                <label htmlFor="account-nickname">닉네임 변경</label>
                <div className="account-inline">
                  <input id="account-nickname" type="text" placeholder="새로운 닉네임 입력" value={newNickname} onChange={e => setNewNickname(e.target.value)} className="hanjul-input" />
                  <button type="submit" className="account-button account-neutral">변경 저장</button>
                </div>
                <p className="account-hint">이 브라우저에서 30일마다 변경할 수 있습니다.</p>
              </form>
            </div>
            <div className="account-panel">
              <h3><LockKeyhole size={20} /> 비밀번호 변경</h3>
              <p className="account-hint">현재 이 기능은 브라우저 정보만 변경합니다. 서버 비밀번호는 로그인 화면의 비밀번호 찾기를 이용하세요.</p>
              <form onSubmit={handleChangePassword}>
                <label htmlFor="account-password">새 비밀번호</label>
                <div className="account-password-field">
                  <input id="account-password" type={showAccountPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="새 비밀번호 입력" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="hanjul-input" />
                  <button type="button" onClick={() => setShowAccountPassword(v => !v)} aria-label={showAccountPassword ? '비밀번호 숨기기' : '비밀번호 표시'}>{showAccountPassword ? <EyeOff size={19} /> : <Eye size={19} />}</button>
                </div>
                <label htmlFor="account-password-check">새 비밀번호 확인</label>
                <div className="account-password-field">
                  <input id="account-password-check" type={showAccountPasswordCheck ? 'text' : 'password'} autoComplete="new-password" placeholder="새 비밀번호 확인" value={newPasswordCheck} onChange={e => setNewPasswordCheck(e.target.value)} className="hanjul-input" />
                  <button type="button" onClick={() => setShowAccountPasswordCheck(v => !v)} aria-label={showAccountPasswordCheck ? '비밀번호 숨기기' : '비밀번호 표시'}>{showAccountPasswordCheck ? <EyeOff size={19} /> : <Eye size={19} />}</button>
                </div>
                <div className="account-actions"><button type="submit" className="account-button account-primary">비밀번호 변경</button></div>
              </form>
            </div>
            <div className="account-panel">
              <h3><ShieldAlert size={20} /> 계정 관리</h3>
              <div className="account-inline account-danger-row">
                <div><strong>브라우저 계정 정보 삭제</strong><p className="account-hint">서버 계정과 작성한 리뷰는 삭제되지 않습니다.</p></div>
                <button type="button" onClick={handleWithdrawal} className="account-button account-danger">정보 삭제</button>
              </div>
            </div>
            <button type="button" className="account-back" onClick={() => setView('form')}>← 홈으로 돌아가기</button>
          </section>
        )}

        {/* 4️⃣ 리뷰 피드 목록 및 댓글 */}
        {view === 'watchlist' && (
          <section className="hanjul-card watchlist-page">
            <div className="watchlist-header">
              <span className="watchlist-label">MY WATCHLIST</span>
              <h2>보고 싶은 영화</h2>
              <p>언젠가 만나고 싶은 영화들을 한곳에.</p>
              <span className="watchlist-count">
                {watchlist.filter(m =>
                  currentUser && m.owner === currentUser.id
                ).length}개의 영화
              </span>
            </div>

            <div className="watchlist-search">
              <Search size={18} />
              <input
                placeholder="저장한 영화 검색"
                value={watchlistQuery}
                onChange={e => setWatchlistQuery(e.target.value)}
              />
            </div>

            <div className="watchlist-collection">
              {watchlist.filter(m =>
                currentUser &&
                m.owner === currentUser.id &&
                m.title.toLowerCase().includes(watchlistQuery.toLowerCase())
              ).map(m => (
                <article
                  className="watchlist-movie-card"
                  key={`${m.owner}-${m.id ?? m.title}`}
                >
                  <div
                    className="watchlist-poster"
                    onClick={() => setSelectedMovie(m)}
                  >
                    {m.poster_path ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w200${m.poster_path}`}
                        alt={m.title}
                      />
                    ) : (
                      <Clapperboard size={40} />
                    )}
                  </div>

                  <div className="watchlist-movie-info">
                    <strong>{m.title}</strong>
                    <button
                      type="button"
                      className="watchlist-detail-btn"
                      onClick={() => setSelectedMovie(m)}
                    >
                      영화 정보 보기
                    </button>
                    <button
                      type="button"
                      className="watchlist-remove-btn"
                      onClick={() => toggleWatchlist(m)}
                    >
                      <Bookmark size={14} />
                      저장 해제
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {!watchlist.some(m =>
              currentUser &&
              m.owner === currentUser.id &&
              m.title.toLowerCase().includes(watchlistQuery.toLowerCase())
            ) && (
                <div className="watchlist-empty">
                  <Bookmark size={40} />
                  <h3>아직 표시할 영화가 없어요.</h3>
                  <p>보고 싶은 영화를 나만의 컬렉션에 담아보세요.</p>
                  <button
                    className="hanjul-btn"
                    onClick={() => setView('form')}
                  >
                    영화 탐색하기
                  </button>
                </div>
              )}
          </section>
        )}

        {view === 'stats' && (
          <section className="hanjul-card">
            <h2>나의 영화 기록</h2>
            {(() => {
              const mine = reviews.filter(r => currentUser && r.author === `${currentUser.nickname}(${maskId(currentUser.id)})`);
              const avg = mine.length ? (mine.reduce((sum, r) => sum + Number(r.rating || 0), 0) / mine.length).toFixed(1) : '-';
              const platforms = mine.reduce((a, r) => { const p = r.platform || '선택 안 함'; a[p] = (a[p] || 0) + 1; return a; }, {});
              return <div className="hanjul-stats"><div><strong>{mine.length}</strong><span>작성한 리뷰</span></div><div><strong>{avg}</strong><span>평균 티켓 평점</span></div><div><strong>{Object.entries(platforms).sort((a, b) => b[1] - a[1])[0]?.[0] || '-'}</strong><span>가장 많이 본 곳</span></div></div>;
            })()}
          </section>
        )}
        {view === 'list' && (
          <section>
            <div className="list-header">
              <h2 className="list-title">
                CINEMA STORIES <span>({displayedReviews.length})</span>
              </h2>
              <span onClick={() => setView('form')} className="hanjul-nav-btn back-btn">← 나도 리뷰 쓰러가기</span>
            </div>

            {/* 명예의 전당 존 (TOP 3) */}
            {topReviews.length > 0 && searchQuery === '' && (
              <div className="honor-container">
                <h3 className="honor-header"><Trophy size={20} aria-hidden="true" /> 이번 주 한줄 Pick (인기 한줄평)</h3>
                <div className="honor-grid">
                  {topReviews.map((r, idx) => (
                    <div key={`honor-${r.id}`} className="honor-card">
                      <div className="honor-badge">RANK {idx + 1}</div>
                      <h4>{r.title}</h4>
                      <p>"{r.review}"</p>
                      <div className="honor-footer">
                        <span>by {r.author}</span>
                        <span className="honor-likes"> {r.likesCount || r.likeCount || 0}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 회원 전용 탭 필터 */}
            {isLoggedIn && (
              <div className="feed-filter-container">
                <button className={`filter-tab-btn ${filterMode === 'all' ? 'active' : ''}`} onClick={() => setFilterMode('all')}> 전체 리뷰 보기</button>
                <button className={`filter-tab-btn ${filterMode === 'mine' ? 'active' : ''}`} onClick={() => setFilterMode('mine')}><Clapperboard size={16} aria-hidden="true" /> 내가 쓴 한줄평만</button>
              </div>
            )}

            {/* 검색창 및 정렬 제어 바 */}
            <div className="search-sort-bar">
              <input type="text" placeholder="영화명 또는 작성자 검색..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="feed-search-input" />
              <select value={sortType} onChange={(e) => setSortType(e.target.value)} className="feed-sort-select">
                <option value="latest"> 최근 등록 순</option>
                <option value="likes"> 좋아요 많은 순</option>
                <option value="dislikes"> 싫어요 많은 순</option>
                <option value="5">5점 평점만</option>
                <option value="4">4점 평점만</option>
                <option value="3">3점 평점만</option>
                <option value="2">2점 평점만</option>
                <option value="1">1점 평점만</option>
              </select>
            </div>

            {displayedReviews.length === 0 ? (
              <div className="empty-msg">조건에 맞는 영화 한줄평이 없어요.</div>
            ) : (
              <div className="review-list">
                {displayedReviews.map((r) => (
                  <div key={r.id} className="review-container-box">
                    <div className="review-item">
                      <div className="review-content">
                        <div className="review-movie">
                          <h3>{r.title}</h3>
                          {r.platform && r.platform !== '🍿 선택 안 함' && (
                            <span className="platform-tag">{r.platform}</span>
                          )}
                          <span className="review-rating">{renderRating(r.rating)}</span>
                          <span className="review-author">by {r.author || '익명 사용자'}</span>
                        </div>
                        <p className="review-text">{r.review}</p>
                        <button type="button" className="hanjul-text-action" onClick={() => shareReview(r)}><Share2 size={15} /> 공유</button>
                        <button type="button" className="hanjul-text-action" onClick={() => setSelectedMovie({ title: r.title })}>영화 정보</button>

                        <div className="reaction-container">
                          <button onClick={() => handleReaction(r.id, 'like')} className="react-btn like-btn"><ThumbsUp size={16} /> <span>좋아요</span> {r.likesCount || r.likeCount || 0}</button>
                          <button onClick={() => handleReaction(r.id, 'dislike')} className="react-btn dislike-btn"><ThumbsDown size={16} /> <span>아쉬워요</span> {r.dislikesCount || r.dislikeCount || 0}</button>
                        </div>
                      </div>
                      {isLoggedIn && currentUser && r.author === `${currentUser.nickname}(${maskId(currentUser.id)})` && (
                        <button onClick={() => handleDeleteTrigger(r.id)} className="delete-btn">삭제</button>
                      )}
                    </div>

                    <div className="comment-section">
                      {(r.comments || [])
                        .filter(c => c.parentId == null)
                        .map(c => (
                          <div key={c.id} style={{ marginBottom: '16px' }}>
                            <div className="comment-item">
                              <span className="comment-author">{c.author}:</span>
                              <span className="comment-text">{c.text}</span>
                            </div>

                            {(r.comments || [])
                              .filter(reply => reply.parentId === c.id)
                              .map(reply => (
                                <div
                                  key={reply.id}
                                  className="comment-item"
                                  style={{
                                    marginLeft: '24px',
                                    marginTop: '8px',
                                    borderLeft: '2px solid #d1d5db',
                                    paddingLeft: '12px'
                                  }}
                                >
                                  <span className="comment-author">
                                    ↳ {reply.author}:
                                  </span>
                                  <span className="comment-text">
                                    {reply.text}
                                  </span>
                                </div>
                              ))}

                            {isLoggedIn && (
                              <div style={{
                                marginLeft: '24px',
                                marginTop: '8px',
                                display: 'flex',
                                gap: '8px'
                              }}>
                                <input
                                  type="text"
                                  placeholder="답글을 남겨보세요."
                                  className="comment-input"
                                  value={commentInputs[`reply-${c.id}`] || ''}
                                  onChange={e => setCommentInputs(prev => ({
                                    ...prev,
                                    [`reply-${c.id}`]: e.target.value
                                  }))}
                                />
                                <button
                                  className="comment-btn"
                                  onClick={() => handleAddComment(r.id, c.id)}
                                >
                                  답글
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      <div className="comment-form">
                        <input type="text" placeholder={isLoggedIn ? "한줄평에 댓글을 달아보세요!" : "댓글을 쓰려면 로그인해주세요."} disabled={!isLoggedIn} value={commentInputs[r.id] || ''} onChange={(e) => setCommentInputs({ ...commentInputs, [r.id]: e.target.value })} className="comment-input" />
                        <button onClick={() => handleAddComment(r.id)} disabled={!isLoggedIn} className="comment-btn">게시</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {/* 모바일 하단 내비게이션 */}
      {view !== 'auth' && (
        <nav className="mobile-bottom-nav" aria-label="모바일 메뉴">
          <button
            type="button"
            className={view === 'form' ? 'active' : ''}
            onClick={() => setView('form')}
          >
            <House size={20} /> 홈
          </button>

          <button
            type="button"
            className={view === 'list' ? 'active' : ''}
            onClick={() => setView('list')}
          >
            <Clapperboard size={20} /> 리뷰
          </button>

          <button
            type="button"
            className={view === 'mypage' || view === 'auth' ? 'active' : ''}
            onClick={() => {
              if (isLoggedIn) {
                setView('mypage');
              } else {
                setView('auth');
                setAuthMode('login');
              }
            }}
          >
            <UserRound size={20} /> 마이
          </button>
        </nav>

      )}

      {/* 영화 상세 정보 */}
      {selectedMovie && (
        <div className="custom-modal-overlay" onClick={() => setSelectedMovie(null)}>
          <div className="custom-modal-box hanjul-movie-detail" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="hanjul-detail-close" onClick={() => setSelectedMovie(null)} aria-label="닫기"><X size={20} /></button>
            {selectedMovie.poster_path && <img className="hanjul-detail-poster" src={`https://image.tmdb.org/t/p/w200${selectedMovie.poster_path}`} alt="" />}
            <h2>{selectedMovie.title}</h2>
            {selectedMovie.release_date && <p>개봉 {selectedMovie.release_date}</p>}
            {selectedMovie.overview && <p>{selectedMovie.overview}</p>}
            {(() => {
              const related = reviews.filter(r => r.title === selectedMovie.title);
              const average = related.length ? (related.reduce((sum, r) => sum + Number(r.rating || 0), 0) / related.length).toFixed(1) : '-';
              return <><p>한줄 리뷰 {related.length}개 · 평균 평점 {average}/5</p>{related.slice(0, 5).map(r => <p key={r.id}>“{r.review}” — {r.author}</p>)}</>;
            })()}
            <button type="button" className="hanjul-btn" onClick={() => toggleWatchlist(selectedMovie)}>{isSaved(selectedMovie) ? '워치리스트에서 제거' : '보고 싶은 영화로 저장'}</button>
          </div>
        </div>
      )}
      {/* 모달 및 토스트 */}
      {modal.isOpen && (
        <div className="custom-modal-overlay" onClick={closeModal}>
          <div className="custom-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-body-text">{modal.message.split('\n').map((line, i) => <div key={i}>{line}</div>)}</div>
            <div className="modal-footer-btns">
              {modal.type === 'confirm' && <button className="modal-btn-cancel" onClick={closeModal}>취소</button>}
              <button className="modal-btn-confirm" onClick={() => { if (modal.onConfirm) modal.onConfirm(); closeModal(); }}>확인</button>
            </div>
          </div>
        </div>
      )}
      <div className={`custom-toast ${toast.isShow ? 'show' : ''}`}>{toast.message}</div>
    </div>
  );
}

export default App;



