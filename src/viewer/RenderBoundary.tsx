import { Component, type ReactNode } from 'react';

export class RenderBoundary extends Component<{children:ReactNode; lang:string}, {failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError() { return {failed:true}; }
  render() {
    if (!this.state.failed) return this.props.children;
    const jp=this.props.lang==='ja';
    return <figure style={{margin:0,width:'100%',height:'100%',display:'grid',gridTemplateRows:'minmax(0,1fr) auto',background:'#c3c3b9'}}>
      <img src={import.meta.env.BASE_URL+'photo/south-render.webp'} alt={jp?'同じ復元モデルの南西斜景':'Southwest view rendered from the same Blender scene'} style={{width:'100%',height:'100%',objectFit:'contain'}}/>
      <figcaption role="status" style={{padding:'0.7rem',background:'var(--panel)'}}>{jp?'静止画表示。回転・分解には WebGL 2 対応のブラウザが必要です。':'Still rendering. Orbit and disassembly require a browser with WebGL 2 enabled.'}</figcaption>
    </figure>;
  }
}
