import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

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

function App() {
  // --- 상태 관리 (State) ---
  const [reviews, setReviews] = useState([]);
  const [title, setTitle] = useState('');
  const [review, setReview] = useState('');
  
  const [rating, setRating] = useState(''); 
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [platform, setPlatform] = useState('🍿 선택 안 함'); 

  const [commentInputs, setCommentInputs] = useState({});
  
  const [view, setView] = useState(() => {
    return readRenamedStorage('hanjul_currentView', 'panda_currentView') || 'form';
  }); 
  
  const [filterMode, setFilterMode] = useState('all');
  const [searchQuery, setSearchQuery] = useState(''); 
  const [sortType, setSortType] = useState('latest'); 

  // 유저 정보 저장
  const [users, setUsers] = useState(() => JSON.parse(readRenamedStorage('hanjul_users', 'panda_users')) || []);
  const [isLoggedIn, setIsLoggedIn] = useState(readRenamedStorage('hanjul_isLoggedIn', 'panda_isLoggedIn') === 'true');
  const [currentUser, setCurrentUser] = useState(JSON.parse(readRenamedStorage('hanjul_currentUser', 'panda_currentUser')) || null);

  // 인증 모드 확장
  const [authMode, setAuthMode] = useState('login');   
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState(''); 
  const [passwordCheck, setPasswordCheck] = useState('');
  
  const [hintQuestion, setHintQuestion] = useState('가장 좋아하는 영화는?');
  const [hintAnswer, setHintAnswer] = useState('');
  const [findResult, setFindResult] = useState(''); 

  // 마이페이지용 상태
  const [newNickname, setNewNickname] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordCheck, setNewPasswordCheck] = useState('');

  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupPasswordCheck, setShowSignupPasswordCheck] = useState(false);

  // 모달 및 토스트 알림 상태
  const [modal, setModal] = useState({ isOpen: false, message: '', type: '', onConfirm: null });
  const [toast, setToast] = useState({ isShow: false, message: '' });

  // --- useEffect 상태 동기화 ---
  useEffect(() => { localStorage.setItem('hanjul_users', JSON.stringify(users)); }, [users]);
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

  // --- 핸들러 함수들 ---
  const showToast = (msg) => {
    setToast({ isShow: true, message: msg });
    setTimeout(() => setToast({ isShow: false, message: '' }), 2500);
  };

  const openModal = (msg, type, onConfirm = null) => { setModal({ isOpen: true, message: msg, type, onConfirm }); };
  const closeModal = () => { setModal({ isOpen: false, message: '', type: '', onConfirm: null }); };

  const fetchReviews = async () => {
    try {
      const res = await axios.get('https://hanjul-7kss.onrender.com/api/reviews');
      setReviews(res.data);
    } catch (err) { console.error("데이터 로드 실패:", err); }
  };

  const maskId = (id) => {
    if (!id) return '';
    return id.length <= 2 ? id.substring(0, 1) + '*'.repeat(id.length - 1) : id.substring(0, 2) + '***';
  };

  // 🌟 아이디어 1번: 내 한줄평 개수를 기반으로 등급 배지 텍스트 구하는 함수
  const getHanjulBadge = () => {
    if (!isLoggedIn || !currentUser) return '';
    const myAuthorTag = `${currentUser.nickname}(${maskId(currentUser.id)})`;
    const myReviewCount = reviews.filter(r => r.author === myAuthorTag).length;

    if (myReviewCount >= 10) return '👑 시네마 마스터';
    if (myReviewCount >= 6) return '🎞️ 영화 탐험가';
    if (myReviewCount >= 3) return '🍿 영화 애호가';
    return '🌱 새싹 관객';
  };

  // 🌟 아이디어 2번: 영화 랜덤 추천 룰렛 기능 함수
  const handleRandomRecommend = () => {
    if (reviews.length === 0) {
      return openModal('아직 피드에 등록된 영화 리뷰가 없습니다. 🎬\n첫 리뷰의 주인공이 되어보세요!', 'alert');
    }
    const randomIndex = Math.floor(Math.random() * reviews.length);
    const randomReview = reviews[randomIndex];
    
    openModal(
      `🎬 한줄의 오늘 밤 추천 영화! 🎬\n\n제목: [ ${randomReview.title} ]\n평점: ${renderPopcorn(randomReview.rating)}\n작성자: ${randomReview.author}\n\n🍿 한줄평: "${randomReview.review}"`,
      'alert'
    );
  };

  const handleReviewChange = (e) => {
    if (e.target.value.length > 500) {
      openModal('한줄평은 최대 500자까지만 작성할 수 있습니다! 🎬', 'alert');
      return;
    }
    setReview(e.target.value);
  };

  // 리뷰 등록
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !review) return openModal('영화 제목과 한줄평을 모두 입력해주세요!', 'alert');
    if (rating === '') return openModal('🍿 팝콘 평점을 선택해주세요!', 'alert');
    if (!isLoggedIn) return openModal('한줄평을 등록하려면 로그인이 필요합니다.', 'alert', () => { setView('auth'); setAuthMode('login'); });

    try {
      const finalAuthor = isAnonymous ? '익명 사용자' : `${currentUser.nickname}(${maskId(currentUser.id)})`;
      
      await axios.post('https://hanjul-7kss.onrender.com/api/reviews', { 
        title, review, rating: Number(rating), author: finalAuthor, platform, 
        likesCount: 0, dislikesCount: 0,
        likeCount: 0, dislikeCount: 0
      });
      setTitle(''); setReview(''); setRating(''); setIsAnonymous(false); setPlatform('🍿 선택 안 함');
      fetchReviews(); showToast('🍿 리뷰가 등록되었습니다!'); setView('list'); 
    } catch (err) { openModal('리뷰 등록에 실패했습니다.', 'alert'); }
  };

  // 좋아요 / 싫어요 처리
  const handleReaction = async (reviewId, type) => {
    if (!isLoggedIn) return openModal('좋아요/싫어요는 로그인이 필요한 기능입니다!', 'alert');
    
    const reactionKey = `hanjul_react_${currentUser.id}_${reviewId}`;
    const oldReactionKey = `pan${'da'}_react_${currentUser.id}_${reviewId}`;
    if (localStorage.getItem(reactionKey) || localStorage.getItem(oldReactionKey)) {
      return openModal('이 한줄평에는 이미 평가를 남기셨습니다! 🎬', 'alert');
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

      await axios.post('https://hanjul-7kss.onrender.com/api/reviews', updatedData);
      localStorage.setItem(reactionKey, type); 
      fetchReviews();
      showToast(type === 'like' ? '👍 좋아요를 눌렀습니다!' : '👎 싫어요를 반영했습니다.');
    } catch (err) {
      openModal('평가 반영에 실패했습니다.', 'alert');
    }
  };

  // 댓글 등록
  const handleAddComment = async (reviewId) => {
    const commentText = commentInputs[reviewId];
    if (!commentText || !commentText.trim()) return openModal('댓글 내용을 입력해주세요.', 'alert');
    if (!isLoggedIn) return openModal('댓글을 달려면 로그인이 필요합니다.', 'alert');

    const commentAuthor = `${currentUser.nickname}(${maskId(currentUser.id)})`;
    try {
      await axios.post(`https://hanjul-7kss.onrender.com/api/reviews/${reviewId}/comments`, { author: commentAuthor, text: commentText });
      setCommentInputs({ ...commentInputs, [reviewId]: '' }); fetchReviews(); showToast('💬 댓글이 등록되었습니다.');
    } catch (err) {
      setReviews(reviews.map(r => r.id === reviewId ? { ...r, comments: [...(r.comments || []), { author: commentAuthor, text: commentText, id: Date.now() }] } : r));
      setCommentInputs({ ...commentInputs, [reviewId]: '' }); showToast('💬 댓글이 등록되었습니다.');
    }
  };

  // 로그인
  const handleLogin = (e) => {
    e.preventDefault();
    const userExists = users.find(u => u.id === username && u.pw === password);
    if (userExists) {
      setIsLoggedIn(true); setCurrentUser(userExists); showToast(`✨ ${userExists.nickname}님 환영합니다!`);
      setView('form'); setUsername(''); setPassword(''); setShowLoginPassword(false);
      setNewNickname(userExists.nickname);
    } else { openModal('아이디 또는 비밀번호가 일치하지 않습니다.', 'alert'); }
  };

  // 로그아웃
  const handleLogout = () => {
    setIsLoggedIn(false); setCurrentUser(null); setUsername(''); setPassword('');
    setNewNickname('');
    showToast('🚪 로그아웃 되었습니다.'); setView('form');
  };

  // 회원가입
  const handleSignup = (e) => {
    e.preventDefault();
    if (password !== passwordCheck) return openModal('입력하신 두 비밀번호가 일치하지 않습니다! 🧐', 'alert');
    if (users.find(u => u.id === username)) return openModal('이미 존재하는 아이디입니다.', 'alert');
    if (!hintAnswer.trim()) return openModal('비밀번호 찾기 질문의 답변을 입력해주세요.', 'alert');

    setUsers([...users, { 
      id: username, 
      pw: password, 
      nickname: nickname,
      hintQuestion: hintQuestion,
      hintAnswer: hintAnswer.trim(),
      lastNicknameChangeDate: null
    }]);
    
    openModal('회원가입이 완료되었습니다!\n로그인 화면으로 이동합니다.', 'alert', () => {
      setAuthMode('login'); setPassword(''); setPasswordCheck(''); setNickname(''); setHintAnswer('');
      setShowSignupPassword(false); setShowSignupPasswordCheck(false);
    });
  };

  // 아이디 찾기 로직
  const handleFindId = (e) => {
    e.preventDefault();
    const found = users.find(u => u.nickname === nickname && u.hintAnswer === hintAnswer.trim());
    if (found) {
      setFindResult(`🔍 가입하신 아이디는 [ ${found.id} ] 입니다.`);
    } else {
      setFindResult('❌ 일치하는 회원 정보가 없습니다. 다시 확인해주세요.');
    }
  };

  // 비밀번호 찾기 로직
  const handleFindPw = (e) => {
    e.preventDefault();
    const found = users.find(u => u.id === username && u.hintQuestion === hintQuestion && u.hintAnswer === hintAnswer.trim());
    if (found) {
      setFindResult(`🔑 비밀번호는 [ ${found.pw} ] 입니다.`);
    } else {
      setFindResult('❌ 질문 또는 답변이 일치하지 않습니다.');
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
        return openModal(`🙅 닉네임은 30일에 한 번만 변경할 수 있습니다!\n\n⏱️ 다시 바꾸려면 앞으로 [ 약 ${remainingDays}일 ] 더 기다려야 합니다.`, 'alert');
      }
    }

    const updatedUser = { 
      ...currentUser, 
      nickname: newNickname.trim(), 
      lastNicknameChangeDate: now 
    };

    setUsers(users.map(u => u.id === currentUser.id ? updatedUser : u));
    setCurrentUser(updatedUser);
    openModal('닉네임이 성공적으로 변경되었습니다! 앞으로 30일간 유지됩니다. ✨', 'alert');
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
    openModal('비밀번호가 성공적으로 변경되었습니다! 🔐', 'alert');
  };

  // 마이페이지 - 회원 탈퇴 로직
  const handleWithdrawal = () => {
    openModal('정말로 탈퇴하시겠습니까? 🥺\n작성하신 데이터와 계정이 모두 삭제되며 복구할 수 없습니다.', 'confirm', () => {
      const updatedUsers = users.filter(u => u.id !== currentUser.id);
      setUsers(updatedUsers);
      setIsLoggedIn(false);
      setCurrentUser(null);
      setNewNickname('');
      showToast('탈퇴가 완료되었습니다. 그동안 이용해 주셔서 감사합니다. 🎬');
      setView('form');
    });
  };

  const handleDeleteTrigger = (id) => {
    openModal('이 리뷰를 정말 삭제하시겠습니까?', 'confirm', async () => {
      try { await axios.delete(`https://hanjul-7kss.onrender.com/api/reviews/${id}`); fetchReviews(); showToast('🗑️ 리뷰가 삭제되었습니다.'); }
      catch (err) { openModal('리뷰 삭제에 실패했습니다.', 'alert'); }
    });
  };

  const renderPopcorn = (num) => '🍿'.repeat(num);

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
    <div className="hanjul-body">
      <div className="hanjul-container">
        
        {/* 상단 헤더 */}
        <header className="hanjul-header">
          <div className="logo-wrapper" onClick={() => setView('form')} style={{ cursor: 'pointer' }}>
            <h1 className="hanjul-title">한줄</h1>
          </div>
          <p className="hanjul-subtitle">나만의 시네마 가이드, 영화 한줄평 서비스</p>
          {isLoggedIn && currentUser ? (
            <div className="auth-status-container">
              <span className="user-badge" onClick={() => setView('mypage')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>
                 {/* 🌟 1번 변경: 마이페이지 링크 옆에 실시간 등급 배지 노출 */}
                 [{getHanjulBadge()}] {currentUser.nickname}님의 마이페이지 
              </span>
              <button onClick={handleLogout} className="logout-btn">로그아웃 </button>
            </div>
          ) : (
            <div className="auth-status-container">
              <button onClick={() => { setView('auth'); setAuthMode('login'); setFindResult(''); }} className="login-nav-btn">로그인 하러가기</button>
            </div>
          )}
        </header>

        {/* 1️⃣ 리뷰 작성 폼 */}
        {view === 'form' && (
          <div>
            <section className="hanjul-card">
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">MOVIE TITLE</label>
                  <input type="text" placeholder="리뷰할 영화 제목을 적어주세요!" value={title} onChange={(e) => setTitle(e.target.value)} className="hanjul-input" />
                </div>

                <div className="form-group">
                  <label className="form-label">WHERE DID YOU WATCH?</label>
                  <select value={platform} onChange={(e) => setPlatform(e.target.value)} className="hanjul-select">
                    <option value="🍿 선택 안 함">🍿 어디서 보셨나요? (플랫폼 선택)</option>
                    <option value="🎬 극장 (CGV/메가박스/롯데시네마)">🎬 일반 극장</option>
                    <option value="🔴 넷플릭스 (Netflix)">🔴 넷플릭스</option>
                    <option value="🟢 티빙 (Tving)">🟢 티빙</option>
                    <option value="🔵 디즈니+ (Disney+)">🔵 디즈니+</option>
                    <option value="🟡 왓챠 (Watcha)">🟡 왓챠</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">POPCORN RATING</label>
                  <select value={rating} onChange={(e) => setRating(e.target.value)} className="hanjul-select">
                    <option value="">🍿 평점 선택</option>
                    <option value="5">🍿 🍿 🍿 🍿 🍿 &nbsp;&nbsp; ( 인생 명작이에요! )</option>
                    <option value="4">🍿 🍿 🍿 🍿 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ( 완전 추천해요! )</option>
                    <option value="3">🍿 🍿 🍿 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ( 평범하고 볼만해요 )</option>
                    <option value="2">🍿 🍿 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ( 살짝 아쉬워요 )</option>
                    <option value="1">🍿 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ( 실망이에요 웅.. )</option>
                  </select>
                </div>
                
                <div className="form-group" style={{ position: 'relative' }}>
                  <label className="form-label">ONE LINE CRITIQUE</label>
                  <input type="text" placeholder="영화에 대한 톡톡 튀는 한줄평을 남겨주세요." value={review} onChange={handleReviewChange} className="hanjul-input" />
                  <span className="char-counter">{review.length} / 500</span>
                </div>

                <div className="form-group checkbox-group">
                  <label className="checkbox-label">
                    <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} className="hanjul-checkbox" />
                     🗝️ '익명 사용자'로 등록하기
                  </label>
                </div>

                <button type="submit" id="review-submit-btn" className="hanjul-btn">리뷰 등록하기 🍿</button>
              </form>
              <div className="nav-wrapper"><span onClick={() => setView('list')} className="hanjul-nav-btn">🍿 다른 사람들의 리뷰 보러가기 →</span></div>
            </section>

            {/* 🌟 2번 변경: 작성 폼 아래에 배치한 '오늘 뭐 보지? 랜덤 추천 룰렛' 카드 */}
            <section className="hanjul-card text-center" style={{ marginTop: '20px', border: '2px dashed #00e676', background: 'rgba(0, 230, 118, 0.05)' }}>
              <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem', color: '#00e676' }}>🎲 오늘 밤 어떤 영화 볼지 고민되시나요?</h3>
              <p style={{ margin: '0 0 15px 0', fontSize: '0.9rem', color: '#aaa' }}>한줄 사용자들이 직접 남긴 보물 같은 한줄평 중 하나를 무작위로 뽑아드려요!</p>
              <button onClick={handleRandomRecommend} className="hanjul-btn" style={{ background: '#00e676', maxWidth: '300px', margin: '0 auto' }}>
                🎬 오늘 뭐 보지? 룰렛 돌리기 🎯
              </button>
            </section>
          </div>
        )}

        {/* 2️⃣ 인증(로그인 / 회원가입 등) */}
        {view === 'auth' && (
          <section className="hanjul-card auth-card">
            <div className="auth-tabs">
              <span className={`auth-tab ${authMode === 'login' ? 'active' : ''}`} onClick={() => { setAuthMode('login'); setFindResult(''); }}>로그인</span>
              <span className={`auth-tab ${authMode === 'signup' ? 'active' : ''}`} onClick={() => { setAuthMode('signup'); setFindResult(''); }}>회원가입</span>
            </div>
            
            {authMode === 'login' && (
              <form onSubmit={handleLogin}>
                <div className="form-group"><label className="form-label">ID</label><input type="text" placeholder="아이디를 입력하세요." value={username} onChange={(e) => setUsername(e.target.value)} className="hanjul-input" required /></div>
                <div className="form-group" style={{ position: 'relative' }}><label className="form-label">PASSWORD</label><input type={showLoginPassword ? "text" : "password"} placeholder="비밀번호를 입력하세요." value={password} onChange={(e) => setPassword(e.target.value)} className="hanjul-input" required /><button type="button" className="pwd-toggle-btn" onClick={() => setShowLoginPassword(!showLoginPassword)}>{showLoginPassword ? "👁️" : "🙈"}</button></div>
                <button type="submit" className="hanjul-btn">로그인하고 리뷰 등록하기</button>
                
                <div className="find-links-container">
                  <span onClick={() => { setAuthMode('findId'); setFindResult(''); setNickname(''); setHintAnswer(''); }}>아이디 찾기 🔍</span> | 
                  <span onClick={() => { setAuthMode('findPw'); setFindResult(''); setUsername(''); setHintAnswer(''); }}>비밀번호 찾기 🔑</span>
                </div>
              </form>
            )}

            {authMode === 'signup' && (
              <form onSubmit={handleSignup}>
                <div className="form-group"><label className="form-label">NICKNAME</label><input type="text" placeholder="커뮤니티에서 사용할 닉네임을 적어주세요." value={nickname} onChange={(e) => setNickname(e.target.value)} className="hanjul-input" required /></div>
                <div className="form-group"><label className="form-label">CREATE ID</label><input type="text" placeholder="새로운 아이디를 입력하세요." value={username} onChange={(e) => setUsername(e.target.value)} className="hanjul-input" required /></div>
                <div className="form-group" style={{ position: 'relative' }}><label className="form-label">CREATE PASSWORD</label><input type={showSignupPassword ? "text" : "password"} placeholder="새로운 비밀번호를 입력하세요." value={password} onChange={(e) => setPassword(e.target.value)} className="hanjul-input" required /><button type="button" className="pwd-toggle-btn" onClick={() => setShowSignupPassword(!showSignupPassword)}>{showSignupPassword ? "👁️" : "🙈"}</button></div>
                <div className="form-group" style={{ position: 'relative' }}><label className="form-label">CREATE PASSWORD CHECK</label><input type={showSignupPasswordCheck ? "text" : "password"} placeholder="비밀번호를 한번 더 입력하세요." value={passwordCheck} onChange={(e) => setPasswordCheck(e.target.value)} className="hanjul-input" required /><button type="button" className="pwd-toggle-btn" onClick={() => setShowSignupPasswordCheck(!showSignupPasswordCheck)}>{showSignupPasswordCheck ? "👁️" : "🙈"}</button></div>
                
                <div className="form-group">
                  <label className="form-label">PASSWORD HINT QUESTION (분실 찾기용)</label>
                  <select value={hintQuestion} onChange={(e) => setHintQuestion(e.target.value)} className="hanjul-select">
                    <option value="가장 좋아하는 영화는?">가장 좋아하는 영화는?</option>
                    <option value="가장 감명깊게 읽은 책은?">가장 감명깊게 읽은 책은?</option>
                    <option value="나의 보물 1호는?">나의 보물 1호는?</option>
                    <option value="태어난 고향 도시 이름은?">태어난 고향 도시 이름은?</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">HINT ANSWER</label>
                  <input type="text" placeholder="힌트 질문의 답변을 입력하세요." value={hintAnswer} onChange={(e) => setHintAnswer(e.target.value)} className="hanjul-input" required />
                </div>

                <button type="submit" className="hanjul-btn signup-btn">가입 완료하기 🎉</button>
              </form>
            )}

            {authMode === 'findId' && (
              <form onSubmit={handleFindId}>
                <h3 className="auth-form-title">🔍 아이디 찾기</h3>
                <div className="form-group"><label className="form-label">NICKNAME</label><input type="text" placeholder="가입하신 닉네임을 입력하세요." value={nickname} onChange={(e) => setNickname(e.target.value)} className="hanjul-input" required /></div>
                <div className="form-group"><label className="form-label">HINT ANSWER (힌트 질문 답변)</label><input type="text" placeholder="가입 시 입력한 힌트 답변을 적어주세요." value={hintAnswer} onChange={(e) => setHintAnswer(e.target.value)} className="hanjul-input" required /></div>
                <button type="submit" className="hanjul-btn">아이디 확인</button>
                {findResult && <div className="find-result-box">{findResult}</div>}
                <div className="nav-wrapper"><span onClick={() => { setAuthMode('login'); setFindResult(''); }} className="hanjul-nav-btn">로그인 화면으로 돌아가기</span></div>
              </form>
            )}

            {authMode === 'findPw' && (
              <form onSubmit={handleFindPw}>
                <h3 className="auth-form-title">🔑 비밀번호 찾기</h3>
                <div className="form-group"><label className="form-label">ID</label><input type="text" placeholder="아이디를 입력하세요." value={username} onChange={(e) => setUsername(e.target.value)} className="hanjul-input" required /></div>
                <div className="form-group">
                  <label className="form-label">HINT QUESTION</label>
                  <select value={hintQuestion} onChange={(e) => setHintQuestion(e.target.value)} className="hanjul-select">
                    <option value="가장 좋아하는 영화는?">가장 좋아하는 영화는?</option>
                    <option value="가장 감명깊게 읽은 책은?">가장 감명깊게 읽은 책은?</option>
                    <option value="나의 보물 1호는?">나의 보물 1호는?</option>
                    <option value="태어난 고향 도시 이름은?">태어난 고향 도시 이름은?</option>
                  </select>
                </div>
                <div className="form-group"><label className="form-label">HINT ANSWER</label><input type="text" placeholder="힌트 질문의 답변을 적어주세요." value={hintAnswer} onChange={(e) => setHintAnswer(e.target.value)} className="hanjul-input" required /></div>
                <button type="submit" className="hanjul-btn">비밀번호 확인</button>
                {findResult && <div className="find-result-box">{findResult}</div>}
                <div className="nav-wrapper"><span onClick={() => { setAuthMode('login'); setFindResult(''); }} className="hanjul-nav-btn">로그인 화면으로 돌아가기</span></div>
              </form>
            )}

            <div className="nav-wrapper"><span onClick={() => setView('form')} className="hanjul-nav-btn back-btn">← 뒤로가기 (취소)</span></div>
          </section>
        )}

        {/* 3️⃣ 마이페이지 화면 */}
        {view === 'mypage' && isLoggedIn && currentUser && (
          <section className="hanjul-card mypage-card">
            <h2 className="mypage-title">🎬 한줄 마이페이지</h2>
            <div className="mypage-info-box">
              <p><strong>아이디:</strong> {currentUser.id}</p>
              <p><strong>현재 닉네임:</strong> {currentUser.nickname}</p>
              {/* 🌟 1번 변경: 마이페이지 프로필 상세에 등급 명시 */}
              <p><strong>현재 활동 등급:</strong> <span style={{ color: '#00e676', fontWeight: 'bold' }}>{getHanjulBadge()}</span></p>
              <p>
                <strong>최근 변경 이력:</strong>{' '}
                {currentUser.lastNicknameChangeDate
                  ? new Date(currentUser.lastNicknameChangeDate).toLocaleDateString()
                  : '없음 (즉시 변경 가능)'}
              </p>
            </div>

            <form onSubmit={handleChangeNickname} className="password-change-form" style={{ marginBottom: '30px' }}>
              <h3>✨ 닉네임 변경 (30일마다 가능)</h3>
              <div className="form-group">
                <label className="form-label">NEW NICKNAME</label>
                <input type="text" placeholder="새로운 닉네임 입력" value={newNickname} onChange={(e) => setNewNickname(e.target.value)} className="hanjul-input" />
              </div>
              <button type="submit" className="hanjul-btn text-sm" style={{ background: '#00e676', color: '#fff' }}>
                닉네임 변경 저장하기 🔄
              </button>
            </form>

            <form onSubmit={handleChangePassword} className="password-change-form">
              <h3>🔐 비밀번호 변경</h3>
              <div className="form-group">
                <label className="form-label">NEW PASSWORD</label>
                <input type="password" placeholder="새 비밀번호" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="hanjul-input" />
              </div>
              <div className="form-group">
                <label className="form-label">CONFIRM NEW PASSWORD</label>
                <input type="password" placeholder="새 비밀번호 확인" value={newPasswordCheck} onChange={(e) => setNewPasswordCheck(e.target.value)} className="hanjul-input" />
              </div>
              <button type="submit" className="hanjul-btn text-sm">비밀번호 변경하기</button>
            </form>

            <div className="withdrawal-zone">
              <h3>🚨 위험 지대</h3>
              <p>회원 탈퇴 시 모든 정보가 영구 삭제됩니다.</p>
              <button onClick={handleWithdrawal} className="withdrawal-btn">회원 탈퇴하기 🥺</button>
            </div>

            <div className="nav-wrapper"><span onClick={() => setView('form')} className="hanjul-nav-btn back-btn">← 홈으로 가기</span></div>
          </section>
        )}

        {/* 4️⃣ 리뷰 피드 목록 및 댓글 */}
        {view === 'list' && (
          <section>
            <div className="list-header">
              <h2 className="list-title">최근 등록된 한줄평 Feed ({displayedReviews.length})</h2>
              <span onClick={() => setView('form')} className="hanjul-nav-btn back-btn">← 나도 리뷰 쓰러가기</span>
            </div>

            {/* 명예의 전당 존 (TOP 3) */}
            {topReviews.length > 0 && searchQuery === '' && (
              <div className="honor-container">
                <h3 className="honor-header">🏆 이번 주 한줄 Pick (인기 한줄평)</h3>
                <div className="honor-grid">
                  {topReviews.map((r, idx) => (
                    <div key={`honor-${r.id}`} className="honor-card">
                      <div className="honor-badge">RANK {idx + 1}</div>
                      <h4>🎬 {r.title}</h4>
                      <p>"{r.review}"</p>
                      <div className="honor-footer">
                        <span>by {r.author}</span>
                        <span className="honor-likes">👍 {r.likesCount || r.likeCount || 0}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 회원 전용 탭 필터 */}
            {isLoggedIn && (
              <div className="feed-filter-container">
                <button className={`filter-tab-btn ${filterMode === 'all' ? 'active' : ''}`} onClick={() => setFilterMode('all')}>🌐 전체 리뷰 보기</button>
                <button className={`filter-tab-btn ${filterMode === 'mine' ? 'active' : ''}`} onClick={() => setFilterMode('mine')}>🎬 내가 쓴 한줄평만</button>
              </div>
            )}

            {/* 검색창 및 정렬 제어 바 */}
            <div className="search-sort-bar">
              <input type="text" placeholder="🔍 영화명 또는 작성자 검색..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="feed-search-input" />
              <select value={sortType} onChange={(e) => setSortType(e.target.value)} className="feed-sort-select">
                <option value="latest">⏱️ 최근 등록 순</option>
                <option value="likes">👍 좋아요 많은 순</option>
                <option value="dislikes">👎 싫어요 많은 순</option>
                <option value="5">⭐ 🍿 5개 평점만</option>
                <option value="4">⭐ 🍿 4개 평점만</option>
                <option value="3">⭐ 🍿 3개 평점만</option>
                <option value="2">⭐ 🍿 2개 평점만</option>
                <option value="1">⭐ 🍿 1개 평점만</option>
              </select>
            </div>
            
            {displayedReviews.length === 0 ? (
              <div className="empty-msg">조건에 맞는 영화 한줄평이 없어요. 🎬</div>
            ) : (
              <div className="review-list">
                {displayedReviews.map((r) => (
                  <div key={r.id} className="review-container-box">
                    <div className="review-item">
                      <div className="review-content">
                        <div className="review-movie">
                          <h3>🎬 {r.title}</h3>
                          {r.platform && r.platform !== '🍿 선택 안 함' && (
                            <span className="platform-tag">{r.platform.split(' ')[0]} {r.platform.split(' ')[1]}</span>
                          )}
                          <span className="review-rating">{renderPopcorn(r.rating)}</span>
                          <span className="review-author">by {r.author || '익명 사용자'}</span>
                        </div>
                        <p className="review-text">{r.review}</p>
                        
                        <div className="reaction-container">
                          <button onClick={() => handleReaction(r.id, 'like')} className="react-btn like-btn">👍 {r.likesCount || r.likeCount || 0}</button>
                          <button onClick={() => handleReaction(r.id, 'dislike')} className="react-btn dislike-btn">👎 {r.dislikesCount || r.dislikeCount || 0}</button>
                        </div>
                      </div>
                      <button onClick={() => handleDeleteTrigger(r.id)} className="delete-btn">삭제</button>
                    </div>

                    <div className="comment-section">
                      {r.comments && r.comments.map((c, idx) => (
                        <div key={idx} className="comment-item">
                          <span className="comment-author">{c.author}:</span>
                          <span className="comment-text">{c.text}</span>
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