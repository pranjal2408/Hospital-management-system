import { HOSPITAL_BG } from '../heroImages'

const PageHeaderBg = () => {
  return (
    <>
      <div className="page-header-bg">
        <img src={HOSPITAL_BG} alt="" className="hero-bg-static" />
      </div>
      <div className="page-header-overlay"></div>
    </>
  )
}

export default PageHeaderBg
