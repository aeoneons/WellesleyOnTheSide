
import { doc, runTransaction} from "firebase/firestore";
import { db } from '../firebaseInit-nonPersistentAuth.js';


//Written by Jessalyn
export async function handleUp(id, profID, user) {
    if (profID === user.email) {alert("You can't vote on your own post."); return 0;} 
    const postRef = doc(db, 'Posts', id)
    const profRef = doc(db, 'Profiles', profID)

    try {
        const out = await runTransaction(db, async (trans) => {
        const postDoc = await trans.get(postRef);
        const profDoc = await trans.get(profRef);
        const newTotal = profDoc.data().TotalUp + 1;
        const newCount = postDoc.data().Vote + 1;
        
        const upVotedUsers = postDoc.data().WhoVoted.Up
        const downVotedUsers = postDoc.data().WhoVoted.Down
        
        if (downVotedUsers.includes(user.email)) {alert('You already downvoted this post. Please remove your vote first.'); return 0;}
        if (upVotedUsers.includes(user.email)) {

          const newUpVotedUsers = upVotedUsers.filter((email) => email !== user.email )
          const newerCount = newCount - 2
          const newerTotal = newTotal - 2

          trans.update(postRef, {Vote: newerCount, WhoVoted: {Down: downVotedUsers, Up: newUpVotedUsers}})
          trans.update(profRef, {TotalUp: newerTotal})
          return (-1);
        
        }
        trans.update(postRef, {Vote: newCount, WhoVoted: {Down: downVotedUsers, Up: [...upVotedUsers, user.email]}})
        trans.update(profRef, {TotalUp: newTotal})
        return 1;
      } )

      return out
    } catch (error) {
      console.log('Transaction Failed: ', error)
      return 0;
    }
  }


export async function handleDown(id, profID, user) {
    if (profID === user.email) {alert("You can't vote on your own post."); return 0;}
    const postRef = doc(db, 'Posts', id)
    const profRef = doc(db, 'Profiles', profID)

    try {
        const out = await runTransaction(db, async (trans) => {
        const postDoc = await trans.get(postRef);
        const newCount = postDoc.data().Vote - 1;
        const upVotedUsers = postDoc.data().WhoVoted.Up
        const downVotedUsers = postDoc.data().WhoVoted.Down
        
        if (upVotedUsers.includes(user.email)) {
          alert('You already upvoted this post. Please remove your vote first.'); 
          return 0;
        
        }
        if (downVotedUsers.includes(user.email)) {
        console.log('removing downvote'); 

        const newDownVotedUsers = downVotedUsers.filter((email) => email !== user.email )
        const newerCount = newCount + 2

        trans.update(postRef, {Vote: newerCount, WhoVoted: {Down: newDownVotedUsers, Up: upVotedUsers}})
        return 1;
        }

        trans.update(postRef, {Vote: newCount, WhoVoted: {Down: [...downVotedUsers, user.email], Up: upVotedUsers}})
        trans.update(postRef, {Vote: newCount})
        return -1;
    })

    return out

    } catch (error) {
    console.log('Transaction Failed: ', error)
    return 0;
    }

}