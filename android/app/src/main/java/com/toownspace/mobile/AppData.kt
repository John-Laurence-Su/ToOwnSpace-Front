package com.toownspace.mobile

import android.content.Context
import android.util.Base64
import android.util.Patterns
import org.json.JSONArray
import org.json.JSONObject
import java.security.MessageDigest
import java.security.SecureRandom
import java.util.Locale
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.PBEKeySpec

data class Learner(val name: String, val email: String)

data class Question(
    val id: String,
    val question: String,
    val answers: List<String>,
    val correct: Int,
    val note: String,
)

data class Quest(
    val id: String,
    val title: String,
    val topic: String,
    val description: String,
    val grade: String = "Grade 9 · English",
    val ownerEmail: String? = null,
    val questions: List<Question> = emptyList(),
)

class LocalStore(context: Context) {
    private val preferences = context.getSharedPreferences("toownspace-mobile", Context.MODE_PRIVATE)

    fun currentUser(): Learner? {
        val email = preferences.getString(SESSION_KEY, null) ?: return null
        val account = accounts().firstOrNull { it.optString("email") == email }
        if (account == null) {
            preferences.edit().remove(SESSION_KEY).apply()
            return null
        }
        return Learner(account.getString("name"), account.getString("email"))
    }

    fun createAccount(name: String, email: String, password: String): Learner {
        val cleanName = name.trim()
        val cleanEmail = email.trim().lowercase(Locale.ROOT)
        require(cleanName.isNotEmpty()) { "Enter your name." }
        require(cleanEmail.isNotEmpty()) { "Enter your email address." }
        require(Patterns.EMAIL_ADDRESS.matcher(cleanEmail).matches()) { "Enter a valid email address." }
        require(password.isNotEmpty()) { "Enter a password." }

        val savedAccounts = accounts()
        require(savedAccounts.none { it.optString("email") == cleanEmail }) {
            "An account with this email already exists. Sign in instead."
        }

        val salt = ByteArray(16).also(SecureRandom()::nextBytes)
        val account = JSONObject()
            .put("name", cleanName)
            .put("email", cleanEmail)
            .put("salt", Base64.encodeToString(salt, Base64.NO_WRAP))
            .put("passwordHash", hashPassword(password, salt))
        saveAccounts(savedAccounts + account)
        preferences.edit().putString(SESSION_KEY, cleanEmail).apply()
        return Learner(cleanName, cleanEmail)
    }

    fun signIn(email: String, password: String): Learner {
        val cleanEmail = email.trim().lowercase(Locale.ROOT)
        require(Patterns.EMAIL_ADDRESS.matcher(cleanEmail).matches()) { "Enter a valid email address." }
        val account = accounts().firstOrNull { it.optString("email") == cleanEmail }
            ?: error("No account found for that email. Create an account first.")
        val salt = Base64.decode(account.getString("salt"), Base64.NO_WRAP)
        val expected = Base64.decode(account.getString("passwordHash"), Base64.NO_WRAP)
        val actual = Base64.decode(hashPassword(password, salt), Base64.NO_WRAP)
        require(MessageDigest.isEqual(expected, actual)) { "That password does not match this account." }
        preferences.edit().putString(SESSION_KEY, cleanEmail).apply()
        return Learner(account.getString("name"), cleanEmail)
    }

    fun signOut() {
        preferences.edit().remove(SESSION_KEY).apply()
    }

    fun loadQuests(): List<Quest> {
        val saved = preferences.getString(QUESTS_KEY, null) ?: return defaultQuests
        return try {
            val array = JSONArray(saved)
            (0 until array.length()).map { index -> array.getJSONObject(index).toQuest() }
        } catch (_: Exception) {
            defaultQuests
        }
    }

    fun saveQuests(quests: List<Quest>) {
        val array = JSONArray()
        quests.forEach { quest ->
            array.put(
                JSONObject()
                    .put("id", quest.id)
                    .put("title", quest.title)
                    .put("topic", quest.topic)
                    .put("description", quest.description)
                    .put("grade", quest.grade)
                    .put("ownerEmail", quest.ownerEmail)
                    .put("questions", JSONArray().apply {
                        quest.questions.forEach { question ->
                            put(
                                JSONObject()
                                    .put("id", question.id)
                                    .put("question", question.question)
                                    .put("answers", JSONArray(question.answers))
                                    .put("correct", question.correct)
                                    .put("note", question.note),
                            )
                        }
                    }),
            )
        }
        check(preferences.edit().putString(QUESTS_KEY, array.toString()).commit()) {
            "Could not save your quests on this device."
        }
    }

    private fun JSONObject.toQuest(): Quest {
        val questionArray = getJSONArray("questions")
        val questions = (0 until questionArray.length()).map { index ->
            val item = questionArray.getJSONObject(index)
            val answerArray = item.getJSONArray("answers")
            require(answerArray.length() == 4) { "A saved question must have four answer choices." }
            val correctAnswer = item.getInt("correct")
            require(correctAnswer in 0..3) { "A saved question has an invalid correct answer." }
            Question(
                id = item.getString("id"),
                question = item.getString("question"),
                answers = (0 until answerArray.length()).map { answerIndex ->
                    answerArray.getString(answerIndex)
                },
                correct = correctAnswer,
                note = item.getString("note"),
            )
        }
        return Quest(
            id = getString("id"),
            title = getString("title"),
            topic = getString("topic"),
            description = getString("description"),
            grade = optString("grade", "Grade 9 · English"),
            ownerEmail = if (isNull("ownerEmail")) null else getString("ownerEmail"),
            questions = questions,
        )
    }

    private fun accounts(): List<JSONObject> {
        val array = JSONArray(preferences.getString(ACCOUNTS_KEY, "[]"))
        return (0 until array.length()).map { array.getJSONObject(it) }
    }

    private fun saveAccounts(accounts: List<JSONObject>) {
        val array = JSONArray().apply {
            accounts.forEach { put(it) }
        }
        check(preferences.edit().putString(ACCOUNTS_KEY, array.toString()).commit()) {
            "Could not save your account on this device."
        }
    }

    private fun hashPassword(password: String, salt: ByteArray): String {
        val spec = PBEKeySpec(password.toCharArray(), salt, PBKDF2_ITERATIONS, 256)
        return try {
            val hash = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256")
                .generateSecret(spec)
                .encoded
            Base64.encodeToString(hash, Base64.NO_WRAP)
        } finally {
            spec.clearPassword()
        }
    }

    private companion object {
        const val ACCOUNTS_KEY = "accounts"
        const val SESSION_KEY = "session"
        const val QUESTS_KEY = "quests"
        const val PBKDF2_ITERATIONS = 120_000
    }
}

val defaultQuests = listOf(
    Quest(
        id = "literary-elements",
        title = "Literary Elements",
        topic = "Literary Elements",
        description = "Explore plot, character, setting, conflict, point of view, and theme.",
        questions = listOf(
            Question(
                "element-1",
                "In a story, what is the term for the main character who faces the central conflict?",
                listOf("The antagonist", "The protagonist", "The narrator", "The audience"),
                1,
                "The protagonist is the central character whose choices and experiences drive the story.",
            ),
            Question(
                "element-2",
                "What is a theme in a work of literature?",
                listOf(
                    "The place where the story happens",
                    "The sequence of events",
                    "A message or insight about life",
                    "The list of characters",
                ),
                2,
                "A theme is an idea or insight about people or life that a reader can infer from the whole work.",
            ),
            Question(
                "element-3",
                "Which detail best reveals a character’s traits?",
                listOf(
                    "The title of the story",
                    "The character’s actions and dialogue",
                    "The page number",
                    "The author’s biography",
                ),
                1,
                "Readers infer characterization from what a character says, thinks, does, and how others respond to them.",
            ),
        ),
    ),
    Quest(
        id = "literary-devices",
        title = "Literary Devices",
        topic = "Literary Devices",
        description = "Practice identifying figurative language, irony, imagery, and symbolism.",
        questions = listOf(
            Question(
                "device-1",
                "A character says one thing but means the opposite. Which figure of speech is this?",
                listOf("Simile", "Hyperbole", "Verbal irony", "Personification"),
                2,
                "Verbal irony occurs when a speaker’s intended meaning differs from the literal meaning of their words.",
            ),
            Question(
                "device-2",
                "What can a storm symbolize in a story besides bad weather?",
                listOf(
                    "A character’s inner conflict",
                    "The story’s setting only",
                    "A list of events",
                    "A conversation between characters",
                ),
                0,
                "Symbolism gives an object or event a deeper meaning, such as a storm representing turmoil or conflict.",
            ),
        ),
    ),
    Quest(
        id = "mythos",
        title = "Mythos & Mythology",
        topic = "Mythos",
        description = "Discover myths, archetypes, legendary heroes, and traditional stories.",
        questions = listOf(
            Question(
                "mythos-1",
                "What is a myth most often created to explain?",
                listOf(
                    "A scientific experiment",
                    "A natural event or cultural belief",
                    "A modern invention",
                    "A personal diary",
                ),
                1,
                "Traditional myths often explain natural events, cultural beliefs, or the origins of a people.",
            ),
            Question(
                "mythos-2",
                "Which quality is commonly associated with a mythological hero?",
                listOf(
                    "A willingness to face a difficult quest",
                    "Avoiding every challenge",
                    "Refusing help from anyone",
                    "Having no effect on the story",
                ),
                0,
                "Mythic heroes often take on difficult quests that test their courage and shape their communities.",
            ),
        ),
    ),
)
