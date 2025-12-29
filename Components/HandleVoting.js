/**
 * voteHandlers.js
 *
 * Author: Jessalyn
 * Submission Date: 2025-12-29
 *
 * Purpose:
 * - Provide atomic, transaction-safe handlers for upvoting and downvoting posts
 * - Ensure voting rules are enforced consistently:
 *   - Users cannot vote on their own posts
 *   - Users cannot upvote and downvote the same post simultaneously
 *   - Re-clicking an existing vote removes that vote
 * - Keep post vote counts and profile aggregate vote totals in sync
 *
 * Primary authorship:
 * - Entire file written by Jessalyn
 *
 * Data behavior:
 * - Uses Firestore transactions (runTransaction) to guarantee consistency between:
 *   (1) Posts/{postId}.Vote and Posts/{postId}.WhoVoted
 *   (2) Profiles/{authorEmail}.TotalUp
 *
 * Attribution (non-AI):
 * - Firestore transaction pattern adapted from Firebase documentation:
 *   https://firebase.google.com/docs/firestore/manage-data/transactions
 *
 * Modifications:
 * - Toggle-based voting logic (click again to remove vote)
 * - Defensive alerts for invalid voting states
 *
 * GenAI use:
 * - ChatGPT (GPT-5.2): assisted with documentation only
 */

import { doc, runTransaction } from "firebase/firestore";
import { db } from '../firebaseInit-nonPersistentAuth.js';

/**
 * Handle an upvote action on a post.
 *
 * Voting rules enforced:
 * - Users cannot upvote their own posts
 * - Users cannot upvote if they have already downvoted
 * - Clicking an existing upvote removes the upvote
 *
 * Transaction effects:
 * - Updates Posts/{id}.Vote
 * - Updates Posts/{id}.WhoVoted.Up
 * - Updates Profiles/{profID}.TotalUp
 *
 * @param {string} id Firestore post ID
 * @param {string} profID Email of the post author (profile ID)
 * @param {Object} user Signed-in Firebase user object
 *
 * @returns {Promise<number>}
 * -  1  → upvote added
 * - -1  → upvote removed
 * -  0  → no change (invalid action or error)
 */
export async function handleUp(id, profID, user) {
  // Prevent voting on own post
  if (profID === user.email) { alert("You can't vote on your own post."); return 0; }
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

      // Cannot upvote if user has already downvoted
      if (downVotedUsers.includes(user.email)) { alert('You already downvoted this post. Please remove your vote first.'); return 0; }

      // Clicking again removes the upvote
      if (upVotedUsers.includes(user.email)) {

        const newUpVotedUsers = upVotedUsers.filter((email) => email !== user.email)
        const newerCount = newCount - 2
        const newerTotal = newTotal - 2

        trans.update(postRef, { Vote: newerCount, WhoVoted: { Down: downVotedUsers, Up: newUpVotedUsers } })
        trans.update(profRef, { TotalUp: newerTotal })
        return (-1);

      }

      // Add upvote
      trans.update(postRef, { Vote: newCount, WhoVoted: { Down: downVotedUsers, Up: [...upVotedUsers, user.email] } })
      trans.update(profRef, { TotalUp: newTotal })
      return 1;
    })

    return out
  } catch (error) {
    console.log('Transaction Failed: ', error)
    return 0;
  }
}


/**
 * Handle a downvote action on a post.
 *
 * Voting rules enforced:
 * - Users cannot downvote their own posts
 * - Users cannot downvote if they have already upvoted
 * - Clicking an existing downvote removes the downvote
 *
 * Transaction effects:
 * - Updates Posts/{id}.Vote
 * - Updates Posts/{id}.WhoVoted.Down
 *
 * @param {string} id Firestore post ID
 * @param {string} profID Email of the post author (profile ID)
 * @param {Object} user Signed-in Firebase user object
 *
 * @returns {Promise<number>}
 * - -1 → downvote added
 * -  1 → downvote removed
 * -  0 → no change (invalid action or error)
 */
export async function handleDown(id, profID, user) {
  // Prevent voting on own post
  if (profID === user.email) { alert("You can't vote on your own post."); return 0; }
  const postRef = doc(db, 'Posts', id)
  const profRef = doc(db, 'Profiles', profID)

  try {
    const out = await runTransaction(db, async (trans) => {
      const postDoc = await trans.get(postRef);
      const newCount = postDoc.data().Vote - 1;
      const upVotedUsers = postDoc.data().WhoVoted.Up
      const downVotedUsers = postDoc.data().WhoVoted.Down

      // Cannot downvote if already upvoted
      if (upVotedUsers.includes(user.email)) {
        alert('You already upvoted this post. Please remove your vote first.');
        return 0;

      }
      // Clicking again removes the downvote
      if (downVotedUsers.includes(user.email)) {
        console.log('removing downvote');

        const newDownVotedUsers = downVotedUsers.filter((email) => email !== user.email)
        const newerCount = newCount + 2

        trans.update(postRef, { Vote: newerCount, WhoVoted: { Down: newDownVotedUsers, Up: upVotedUsers } })
        return 1;
      }

      // Add downvote
      trans.update(postRef, { Vote: newCount, WhoVoted: { Down: [...downVotedUsers, user.email], Up: upVotedUsers } })
      trans.update(postRef, { Vote: newCount })
      return -1;
    })

    return out

  } catch (error) {
    console.log('Transaction Failed: ', error)
    return 0;
  }

}