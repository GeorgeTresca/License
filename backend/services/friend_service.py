from sqlalchemy.orm import Session
from repositories.friendship_repository import FriendshipRepository


class FriendService:
    def __init__(self, friendship_repo: FriendshipRepository):
        self.friendship_repo = friendship_repo

    def send_friend_request(self, sender_id: int, receiver_id: int):
        """
        Trimite o cerere de prietenie între doi utilizatori, dacă nu există deja o relație între ei.

        :param sender_id: ID-ul utilizatorului care trimite cererea.
        :param receiver_id: ID-ul utilizatorului care primește cererea.
        :return: Obiectul cererii de prietenie create.
        :raises ValueError: dacă utilizatorul își trimite cerere lui însuși,
                            dacă cererea este deja trimisă sau
                            dacă sunt deja prieteni.

        """
        if sender_id == receiver_id:
            raise ValueError("You cannot send a friend request to yourself.")

        existing = self.friendship_repo.get_friendship(sender_id, receiver_id)
        if existing:
            if existing.status == "accepted":
                raise ValueError("You are already friends.")
            if existing.status == "pending":
                raise ValueError("Friend request already sent.")
            if existing.status == "rejected":
                self.friendship_repo.delete_friendship(existing.id)

        return self.friendship_repo.create_friend_request(sender_id, receiver_id)

    def accept_friend_request(self, request_id: int, user_id: int):
        """
        Acceptă o cerere de prietenie primită de utilizator.

        :param request_id: ID-ul cererii de prietenie.
        :param user_id: ID-ul utilizatorului care acceptă cererea.
        :return: Obiectul de prietenie actualizat cu status „accepted”.
        :raises ValueError: dacă cererea nu există, nu aparține utilizatorului sau nu este în stare „pending”.
        """
        friendship = self.friendship_repo.get_friendship_by_id(request_id)
        if not friendship or friendship.receiver_id != user_id:
            raise ValueError("Friend request not found or not meant for you.")
        if friendship.status != "pending":
            raise ValueError("Friend request already accepted or rejected.")

        friendship.status = "accepted"
        self.friendship_repo.db.commit()
        return friendship

    def reject_friend_request(self, request_id: int, user_id: int):
        """
        Respinge o cerere de prietenie și o șterge din baza de date.

        :param request_id: ID-ul cererii de prietenie.
        :param user_id: ID-ul utilizatorului care respinge cererea.
        :return: Mesaj de confirmare a respingerii cererii.
        :raises ValueError: dacă cererea nu există sau nu aparține utilizatorului.
        """
        friendship = self.friendship_repo.get_friendship_by_id(request_id)
        if not friendship or friendship.receiver_id != user_id:
            raise ValueError("Friend request not found or not meant for you.")

        self.friendship_repo.db.delete(friendship)
        self.friendship_repo.db.commit()
        return "Friend request rejected and removed"

    def delete_friend(self, friendship_id: int):
        """
        Șterge definitiv o relație de prietenie între doi utilizatori.

        :param friendship_id: ID-ul relației de prietenie.
        :return: None
        """
        self.friendship_repo.delete_friendship(friendship_id)

    def view_pending_requests(self, user_id: int):
        """
        Returnează toate cererile de prietenie primite și aflate în așteptare.

        :param user_id: ID-ul utilizatorului care primește cererile.
        :return: Listă de cereri de prietenie cu status „pending”.
        """
        return self.friendship_repo.get_pending_requests(user_id)

    def view_sent_requests(self, user_id: int):
        """
        Returnează toate cererile de prietenie trimise de utilizator și aflate în așteptare.

        :param user_id: ID-ul utilizatorului care a trimis cererile.
        :return: Listă de cereri de prietenie cu status „pending”.
        """
        return self.friendship_repo.get_sent_pending_requests(user_id)

    def view_friends(self, user_id: int):
        """
        Returnează lista de prieteni ai utilizatorului (relații cu status „accepted”).

        :param user_id: ID-ul utilizatorului pentru care se caută prietenii.
        :return: Listă de utilizatori cu care există o relație de prietenie.
        """
        return self.friendship_repo.get_friends(user_id)
