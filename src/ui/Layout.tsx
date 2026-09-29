import { NavLink, Outlet } from 'react-router';

export function Layout() {
  return (
    <div className="app">
      <header className="top">
        <NavLink to="/" className="brand">star-voyage</NavLink>
        <nav>
          <NavLink to="/chart">내 차트</NavLink>
          <NavLink to="/transit">트랜짓</NavLink>
          <NavLink to="/synastry">궁합</NavLink>
          <NavLink to="/learn">배우기</NavLink>
        </nav>
      </header>
      <main><Outlet /></main>
      <footer className="foot">
        점성술 해설은 재미와 자기 성찰용입니다. 천체 위치는 astronomy-engine으로 계산합니다.{' '}
        도시 데이터: <a href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer">GeoNames</a> (CC BY 4.0), 가공
      </footer>
    </div>
  );
}
