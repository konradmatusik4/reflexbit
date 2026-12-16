import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js'
import {getAuth, signInAnonymously, connectAuthEmulator} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js'
import {getFirestore, collection, query, orderBy, limit, onSnapshot, runTransaction,
  doc, serverTimestamp, connectFirestoreEmulator} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js'
import {validName,validScore} from './core.js'

export async function connect(local, render, failed) {
  const config = local ? {projectId:'demo-reflexbit',apiKey:'demo',appId:'demo'} :
    await fetch('/__/firebase/init.json',{cache:'no-store'}).then(r=>r.json())
  const app = initializeApp(config)
  const auth = getAuth(app)
  const db = getFirestore(app)
  if (local) {
    connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true})
    connectFirestoreEmulator(db,'127.0.0.1',8080)
  }
  const scores = collection(db,'scores')
  onSnapshot(query(scores,orderBy('score','desc'),limit(20)),{includeMetadataChanges:true},
    snapshot => render(snapshot.docs.map(d=>({...d.data(),id:d.id})),snapshot.metadata.fromCache),failed)
  return {
    async login() {
      await auth.authStateReady()
      const user = auth.currentUser || (await signInAnonymously(auth)).user
      if (!user.isAnonymous) throw Error('Anonymous account required')
      return user.uid
    },
    save(uid,nickname,score) {
      if (!validScore(score) || !validName(nickname) || auth.currentUser?.uid !== uid)
        throw Error('Invalid record')
      const ref = doc(scores,uid)
      return runTransaction(db,async tx => {
        const previous = await tx.get(ref)
        if (previous.exists() && previous.data().score >= score)
          return {best:previous.data().score,improved:false}
        tx.set(ref,{score,nickname,updatedAt:serverTimestamp()})
        return {best:score,improved:true}
      })
    }
  }
}
