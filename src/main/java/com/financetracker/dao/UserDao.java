package com.financetracker.dao;

import com.financetracker.model.User;

import org.hibernate.SessionFactory;
import org.hibernate.query.Query;

import java.util.List;
import java.util.Optional;

public class UserDao extends BaseDao {

    public UserDao(SessionFactory sf) { super(sf); }

    public User create(User u) {
        return tx(sess -> {
            sess.persist(u);
            // persist sets the id on u if it's generated
            return u;
        });
    }

    public Optional<User> findById(Long id) {
        return tx(sess -> Optional.ofNullable(sess.find(User.class, id)));
    }

    public Optional<User> findByUsername(String username) {
        return tx(sess -> {
            Query<User> q = sess.createQuery("FROM User u WHERE u.username = :username", User.class);
            q.setParameter("username", username);
            return q.uniqueResultOptional();
        });
    }

    public List<User> listAll() {
        return tx(sess -> sess.createQuery("FROM User u ORDER BY u.id", User.class).list());
    }

    public void delete(User u) {
        tx(sess -> {
            sess.remove(u);
            return null;
        });
    }
}
