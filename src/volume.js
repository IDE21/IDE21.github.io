import * as T from 'three';
export function volume(root){
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
 if(!gl)return null;
 canvas.className='space';root.append(canvas);
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,1,12000);
 const mesh=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshPhongMaterial({shininess:65,specular:0xc5ebff}),6500);
 mesh.frustumCulled=false;scene.add(mesh,new T.AmbientLight(0xffffff,1.5));
 const key=new T.DirectionalLight(0xffffff,2.3);key.position.set(-3,6,4);scene.add(key);
 const obj=new T.Object3D(),color=new T.Color();
 let w,h,f;
 return {
 resize(x,y){w=x;h=y;f=y/2/Math.tan(Math.PI*48/360);camera.aspect=x/y;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(x,y,false)},
 add(i,x,y,z,r,c){obj.position.set(x-w/2,h/2-y,z*h);obj.scale.setScalar(r);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,color.set(c))},
 paint(n,t,zoom,cx,cy){mesh.count=n;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;camera.position.set((cx-w/2)*zoom,(h/2-cy)*zoom,f*(1-zoom*.97));camera.rotation.z=.012*Math.sin(t*.6)+zoom*.3;renderer.render(scene,camera)},
 stop(){mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();renderer.dispose();canvas.remove()}
 }
}

export const engine={WebGLRenderer:T.WebGLRenderer,Scene:T.Scene,PerspectiveCamera:T.PerspectiveCamera,Group:T.Group,DirectionalLight:T.DirectionalLight,AmbientLight:T.AmbientLight,SphereGeometry:T.SphereGeometry,Mesh:T.Mesh,MeshPhongMaterial:T.MeshPhongMaterial,MeshBasicMaterial:T.MeshBasicMaterial};
