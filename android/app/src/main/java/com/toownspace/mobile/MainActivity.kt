package com.toownspace.mobile

import android.os.Bundle
import androidx.activity.compose.BackHandler
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

private val Paper = Color(0xFFF5F6F1)
private val CardWhite = Color(0xFFFBFCF8)
private val Ink = Color(0xFF282A25)
private val Muted = Color(0xFF85877F)
private val Green = Color(0xFF365E4B)
private val GreenPale = Color(0xFFEDF2EB)
private val Lilac = Color(0xFFF0EDF7)
private val Peach = Color(0xFFF8EFE7)
private val Mint = Color(0xFFEAF2E9)

private enum class AppPage(val label: String, val icon: String) {
    Home("Home", "⌂"),
    Quests("Quests", "✳"),
    Rooms("Rooms", "▧"),
    Friends("Friends", "♡"),
    Quiz("Quest", "✿"),
    CreateQuest("New quest", "+"),
    Manage("Manage", "✎"),
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme(
                colorScheme = lightColorScheme(
                    primary = Green,
                    onPrimary = Color.White,
                    background = Paper,
                    surface = CardWhite,
                    onSurface = Ink,
                    onBackground = Ink,
                ),
            ) {
                ToOwnSpaceApp(LocalStore(applicationContext))
            }
        }
    }
}

@Composable
private fun ToOwnSpaceApp(store: LocalStore) {
    var user by remember { mutableStateOf(store.currentUser()) }
    var page by remember(user) { mutableStateOf(if (user == null) null else AppPage.Home) }
    var quests by remember { mutableStateOf(store.loadQuests()) }
    var selectedQuestId by remember { mutableStateOf(defaultQuests.first().id) }
    var questionIndex by remember { mutableStateOf(0) }
    var selectedAnswer by remember { mutableStateOf<Int?>(null) }
    var score by remember { mutableStateOf(0) }
    var completed by remember { mutableStateOf(false) }
    var notice by remember { mutableStateOf("") }
    var pendingDelete by remember { mutableStateOf<Quest?>(null) }

    val selectedQuest = quests.firstOrNull { it.id == selectedQuestId }

    fun saveQuestChanges(updated: List<Quest>): Boolean {
        try {
            store.saveQuests(updated)
            quests = updated
            notice = ""
            return true
        } catch (error: Exception) {
            notice = error.message ?: "Your changes could not be saved on this device."
            return false
        }
    }

    fun openQuest(quest: Quest) {
        if (quest.questions.isEmpty()) {
            notice = "Add at least one question before starting this quest."
            return
        }
        selectedQuestId = quest.id
        questionIndex = 0
        selectedAnswer = null
        score = 0
        completed = false
        notice = ""
        page = AppPage.Quiz
    }

    if (user == null) {
        AuthScreen(
            store = store,
            onAuthenticated = {
                user = it
                notice = ""
            },
        )
        return
    }

    val learner = user ?: return
    val currentPage = page ?: AppPage.Home
    val showBack = currentPage == AppPage.Quiz ||
        currentPage == AppPage.CreateQuest ||
        currentPage == AppPage.Manage
    BackHandler(enabled = showBack) {
        notice = ""
        page = AppPage.Quests
    }

    Scaffold(
        containerColor = Paper,
        topBar = {
            AppTopBar(
                title = when (currentPage) {
                    AppPage.Home -> "Your space"
                    AppPage.Quests -> "Your quests"
                    AppPage.Rooms -> "Study rooms"
                    AppPage.Friends -> "Your learning circle"
                    AppPage.Quiz -> selectedQuest?.title ?: "Quest"
                    AppPage.CreateQuest -> "Create a quest"
                    AppPage.Manage -> selectedQuest?.title ?: "Manage quest"
                },
                learner = learner,
                showBack = showBack,
                onBack = {
                    notice = ""
                    page = if (currentPage == AppPage.Manage) AppPage.Quests else AppPage.Quests
                },
                onSignOut = {
                    store.signOut()
                    user = null
                    notice = ""
                },
            )
        },
        bottomBar = {
            if (currentPage != AppPage.Quiz) {
                NavigationBar(containerColor = CardWhite) {
                    listOf(AppPage.Home, AppPage.Quests, AppPage.Rooms, AppPage.Friends).forEach { destination ->
                        NavigationBarItem(
                            selected = currentPage == destination ||
                                (currentPage == AppPage.Manage && destination == AppPage.Quests),
                            onClick = {
                                page = destination
                                notice = ""
                            },
                            icon = { Text(destination.icon, fontSize = 19.sp) },
                            label = { Text(destination.label, fontSize = 11.sp) },
                        )
                    }
                }
            }
        },
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding),
        ) {
            if (notice.isNotBlank() && currentPage != AppPage.Quests &&
                currentPage != AppPage.Rooms && currentPage != AppPage.Friends
            ) {
                NoticeBanner(notice)
            }
            when (currentPage) {
                AppPage.Home -> HomeScreen(
                    learner = learner,
                    quests = quests,
                    onExplore = { page = AppPage.Quests },
                    onStartQuest = ::openQuest,
                    onRooms = { page = AppPage.Rooms },
                    onFriends = { page = AppPage.Friends },
                )
                AppPage.Quests -> QuestLibraryScreen(
                    quests = quests,
                    learner = learner,
                    notice = notice,
                    onCreate = {
                        notice = ""
                        page = AppPage.CreateQuest
                    },
                    onStart = ::openQuest,
                    onManage = { quest ->
                        selectedQuestId = quest.id
                        notice = ""
                        page = AppPage.Manage
                    },
                    onDelete = { pendingDelete = it },
                )
                AppPage.Rooms -> RoomsScreen(notice = notice, onNotice = { notice = it })
                AppPage.Friends -> FriendsScreen(notice = notice, onNotice = { notice = it })
                AppPage.CreateQuest -> CreateQuestScreen(
                    onCancel = { page = AppPage.Quests },
                    onCreate = { title, topic, description ->
                        val quest = Quest(
                            id = "quest-${System.currentTimeMillis()}",
                            title = title.trim(),
                            topic = topic.trim(),
                            description = description.trim(),
                            ownerEmail = learner.email,
                        )
                        if (saveQuestChanges(quests + quest)) {
                            selectedQuestId = quest.id
                            page = AppPage.Manage
                        }
                    },
                )
                AppPage.Manage -> {
                    val quest = selectedQuest
                    if (quest == null || quest.ownerEmail != learner.email) {
                        NoticeBanner("Only the person who created this quest can manage it.")
                    } else {
                        ManageQuestScreen(
                            quest = quest,
                            notice = notice,
                            onNotice = { notice = it },
                            onSave = { updatedQuest ->
                                saveQuestChanges(quests.map {
                                    if (it.id == updatedQuest.id) updatedQuest else it
                                })
                            },
                        )
                    }
                }
                AppPage.Quiz -> {
                    val quest = selectedQuest
                    if (quest == null || quest.questions.isEmpty()) {
                        EmptyState(
                            title = "This quest is not ready yet",
                            message = "Choose another quest or add a question first.",
                            action = "Browse quests",
                            onAction = { page = AppPage.Quests },
                        )
                    } else if (completed) {
                        CompletionScreen(
                            quest = quest,
                            score = score,
                            onMoreQuests = { page = AppPage.Quests },
                        )
                    } else {
                        val question = quest.questions[questionIndex]
                        QuizScreen(
                            quest = quest,
                            question = question,
                            questionIndex = questionIndex,
                            selectedAnswer = selectedAnswer,
                            score = score,
                            onChoose = { answer ->
                                if (selectedAnswer == null) {
                                    selectedAnswer = answer
                                    if (answer == question.correct) score += 25
                                }
                            },
                            onNext = {
                                if (questionIndex == quest.questions.lastIndex) {
                                    completed = true
                                } else {
                                    questionIndex += 1
                                    selectedAnswer = null
                                }
                            },
                        )
                    }
                }
            }
        }
    }

    pendingDelete?.let { quest ->
        AlertDialog(
            onDismissRequest = { pendingDelete = null },
            title = { Text("Delete this quest?") },
            text = { Text("“${quest.title}” and its questions will be removed from this device.") },
            confirmButton = {
                TextButton(onClick = {
                    saveQuestChanges(quests.filterNot { it.id == quest.id })
                    if (selectedQuestId == quest.id) selectedQuestId = defaultQuests.first().id
                    pendingDelete = null
                }) { Text("Delete", color = Color(0xFF9B4339)) }
            },
            dismissButton = {
                TextButton(onClick = { pendingDelete = null }) { Text("Cancel") }
            },
        )
    }
}

@Composable
private fun AuthScreen(store: LocalStore, onAuthenticated: (Learner) -> Unit) {
    var isSignUp by remember { mutableStateOf(false) }
    var name by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var notice by remember { mutableStateOf("") }
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Paper)
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 24.dp, vertical = 30.dp),
        verticalArrangement = Arrangement.Center,
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Surface(shape = RoundedCornerShape(11.dp), color = Green) {
                Text(
                    "T",
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                    color = Color.White,
                    fontSize = 23.sp,
                    fontWeight = FontWeight.Bold,
                )
            }
            Spacer(Modifier.width(10.dp))
            Text("ToOwnSpace", color = Green, fontSize = 23.sp, fontWeight = FontWeight.Bold)
        }
        Spacer(Modifier.height(36.dp))
        Eyebrow(if (isSignUp) "YOUR NEXT CHAPTER STARTS HERE" else "WELCOME BACK, LEARNER")
        Spacer(Modifier.height(9.dp))
        Text(
            if (isSignUp) "Create your account" else "Let’s pick up where you left off.",
            fontSize = 29.sp,
            lineHeight = 35.sp,
            fontWeight = FontWeight.Bold,
            color = Ink,
        )
        Spacer(Modifier.height(8.dp))
        Text(
            if (isSignUp) "Make a little space for learning." else "Your study buddies are saving you a seat.",
            color = Muted,
        )
        Spacer(Modifier.height(26.dp))
        if (isSignUp) {
            AppTextField("Your name", name, { name = it }, placeholder = "e.g. Alex Morgan")
            Spacer(Modifier.height(14.dp))
        }
        AppTextField("Email address", email, { email = it }, placeholder = "you@example.com")
        Spacer(Modifier.height(14.dp))
        AppTextField("Password", password, { password = it }, placeholder = "Enter any password", password = true)
        if (notice.isNotBlank()) {
            Spacer(Modifier.height(14.dp))
            NoticeBanner(notice)
        }
        Spacer(Modifier.height(20.dp))
        PrimaryButton(
            text = if (isSignUp) "Create my account  →" else "Sign in  →",
            onClick = {
                try {
                    onAuthenticated(
                        if (isSignUp) store.createAccount(name, email, password)
                        else store.signIn(email, password),
                    )
                } catch (error: Exception) {
                    notice = error.message ?: "Your account could not be opened."
                }
            },
        )
        Spacer(Modifier.height(14.dp))
        OutlinedButton(
            onClick = {
                isSignUp = !isSignUp
                notice = ""
            },
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(13.dp),
        ) {
            Text(if (isSignUp) "Already part of the garden? Sign in" else "New to ToOwnSpace? Create an account")
        }
        Spacer(Modifier.height(25.dp))
        Text(
            "Your account and learning progress stay on this device.",
            color = Muted,
            fontSize = 12.sp,
            textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth(),
        )
    }
}

@Composable
private fun AppTopBar(
    title: String,
    learner: Learner,
    showBack: Boolean,
    onBack: () -> Unit,
    onSignOut: () -> Unit,
) {
    Surface(color = CardWhite, shadowElevation = 1.dp) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 18.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                if (showBack) {
                    TextButton(onClick = onBack, contentPadding = androidx.compose.foundation.layout.PaddingValues(0.dp)) {
                        Text("←", fontSize = 23.sp, color = Green)
                    }
                    Spacer(Modifier.width(7.dp))
                }
                Column {
                    Text("ToOwnSpace", color = Green, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                    Text(title, color = Ink, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
                }
            }
            TextButton(onClick = onSignOut) {
                Surface(shape = CircleShape, color = GreenPale, modifier = Modifier.size(34.dp)) {
                    androidx.compose.foundation.layout.Box(contentAlignment = Alignment.Center) {
                        Text(learner.name.firstOrNull()?.uppercase() ?: "?", color = Green, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}

@Composable
private fun HomeScreen(
    learner: Learner,
    quests: List<Quest>,
    onExplore: () -> Unit,
    onStartQuest: (Quest) -> Unit,
    onRooms: () -> Unit,
    onFriends: () -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(18.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Eyebrow("A FRESH CHANCE TO GROW")
        Text("Good morning, ${learner.name.substringBefore(" ")} ☀", fontSize = 25.sp, fontWeight = FontWeight.Bold)
        Text("A little progress, every day. You’ve got this.", color = Muted)
        PrimaryButton("Explore quests  →", onExplore)
        Row(horizontalArrangement = Arrangement.spacedBy(9.dp)) {
            StatCard("✳", "1,240", "TOTAL PETALS", Lilac, Modifier.weight(1f))
            StatCard("♨", "3 days", "DAY STREAK", Peach, Modifier.weight(1f))
            StatCard("◷", "4.5 hrs", "TIME LEARNED", Mint, Modifier.weight(1f))
        }
        SectionTitle("Keep growing", "PICK UP YOUR PACE")
        val featuredQuest = quests.firstOrNull()
        if (featuredQuest != null) {
            AppCard(background = GreenPale) {
                Eyebrow(featuredQuest.grade.uppercase())
                Spacer(Modifier.height(8.dp))
                Text(featuredQuest.title, fontSize = 21.sp, fontWeight = FontWeight.Bold)
                Text("${featuredQuest.topic} · ${featuredQuest.questions.size} questions", color = Muted)
                Spacer(Modifier.height(14.dp))
                PrimaryButton(
                    "Start quest  →",
                    onClick = { onStartQuest(featuredQuest) },
                    enabled = featuredQuest.questions.isNotEmpty(),
                )
            }
        }
        SectionTitle("Your study rooms", "LEARN BETTER, TOGETHER")
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            MiniRoom("◌", "Lit Circle", "3 online", Lilac, Modifier.weight(1f), onRooms)
            MiniRoom("⌘", "Math & Matcha", "1 online", Peach, Modifier.weight(1f), onRooms)
        }
        SectionTitle("Study buddies", "YOUR LEARNING CIRCLE")
        AppCard {
            BuddyRow("M", "Mia Chen", "Reading a short story", "860", Color(0xFFF0CBBB))
            HorizontalDivider(color = Paper)
            BuddyRow("J", "Jay Patel", "On a 5-day streak", "720", Color(0xFF849BB1))
            Spacer(Modifier.height(8.dp))
            TextButton(onClick = onFriends) { Text("View your circle  →", color = Green) }
        }
    }
}

@Composable
private fun QuestLibraryScreen(
    quests: List<Quest>,
    learner: Learner,
    notice: String,
    onCreate: () -> Unit,
    onStart: (Quest) -> Unit,
    onManage: (Quest) -> Unit,
    onDelete: (Quest) -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(18.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Eyebrow("GRADE 9 · ENGLISH")
        Text("Choose your next quest", fontSize = 25.sp, fontWeight = FontWeight.Bold)
        Text("Explore literature topics and earn petals as you learn.", color = Muted)
        PrimaryButton("＋  Create a quest", onCreate)
        if (notice.isNotBlank()) NoticeBanner(notice)
        quests.forEach { quest ->
            val ownsQuest = quest.ownerEmail == learner.email
            AppCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text("✿", color = Green, fontSize = 25.sp)
                    Eyebrow(quest.grade.uppercase())
                }
                Spacer(Modifier.height(10.dp))
                Eyebrow(quest.topic.uppercase())
                Text(quest.title, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                Text(quest.description, color = Muted, lineHeight = 21.sp)
                Text(
                    "✳  ${quest.questions.size} ${if (quest.questions.size == 1) "question" else "questions"} · " +
                        if (ownsQuest) "Created by you" else "Literature quest",
                    color = Green,
                    fontSize = 12.sp,
                )
                PrimaryButton(
                    "Start quest  →",
                    onClick = { onStart(quest) },
                    enabled = quest.questions.isNotEmpty(),
                )
                if (ownsQuest) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(onClick = { onManage(quest) }, modifier = Modifier.weight(1f)) {
                            Text("Manage quest")
                        }
                        TextButton(onClick = { onDelete(quest) }) {
                            Text("Delete", color = Color(0xFF9B4339))
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun CreateQuestScreen(
    onCancel: () -> Unit,
    onCreate: (String, String, String) -> Unit,
) {
    var title by remember { mutableStateOf("") }
    var topic by remember { mutableStateOf("") }
    var description by remember { mutableStateOf("") }
    var notice by remember { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(18.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Eyebrow("YOUR QUEST · YOUR QUESTIONS")
        Text("Create a literature quest", fontSize = 25.sp, fontWeight = FontWeight.Bold)
        Text("You’ll be the quest owner and can add questions or manage the quest later.", color = Muted)
        AppCard {
            AppTextField("Quest title", title, { title = it }, placeholder = "e.g. Myths and heroes")
            AppTextField("Topic", topic, { topic = it }, placeholder = "e.g. Mythos, poetry")
            AppTextField(
                "Description",
                description,
                { description = it },
                placeholder = "What will learners explore in this quest?",
                minLines = 3,
            )
            if (notice.isNotBlank()) NoticeBanner(notice)
            PrimaryButton("Create quest  →", {
                if (title.isBlank() || topic.isBlank() || description.isBlank()) {
                    notice = "Add a title, topic, and short description for your quest."
                } else {
                    onCreate(title, topic, description)
                }
            })
            OutlinedButton(onClick = onCancel, modifier = Modifier.fillMaxWidth()) { Text("Cancel") }
        }
    }
}

@Composable
private fun ManageQuestScreen(
    quest: Quest,
    notice: String,
    onNotice: (String) -> Unit,
    onSave: (Quest) -> Boolean,
) {
    var editingId by remember(quest.id) { mutableStateOf<String?>(null) }
    var questionText by remember(quest.id) { mutableStateOf("") }
    val answers = remember(quest.id) { mutableStateListOf("", "", "", "") }
    var correct by remember(quest.id) { mutableStateOf(0) }
    var note by remember(quest.id) { mutableStateOf("") }

    fun loadQuestion(question: Question?) {
        editingId = question?.id
        questionText = question?.question.orEmpty()
        for (index in 0..3) answers[index] = question?.answers?.getOrNull(index).orEmpty()
        correct = question?.correct ?: 0
        note = question?.note.orEmpty()
        onNotice("")
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(18.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Eyebrow("${quest.grade.uppercase()} · ${quest.topic.uppercase()}")
        Text(quest.title, fontSize = 25.sp, fontWeight = FontWeight.Bold)
        Text(quest.description, color = Muted)
        AppCard {
            Text("${quest.questions.size} ${if (quest.questions.size == 1) "question" else "questions"}", fontSize = 19.sp, fontWeight = FontWeight.Bold)
            if (quest.questions.isEmpty()) {
                Text("No questions yet. Add your first question to make this quest playable.", color = Muted)
            }
            quest.questions.forEachIndexed { index, question ->
                HorizontalDivider(color = Paper)
                Text("${(index + 1).toString().padStart(2, '0')}  ${question.question}", fontWeight = FontWeight.SemiBold)
                Text("Answer: ${question.answers.getOrNull(question.correct).orEmpty()}", color = Muted)
                Row {
                    TextButton(onClick = { loadQuestion(question) }) { Text("Edit") }
                    TextButton(onClick = {
                        if (quest.questions.size == 1) {
                            onNotice("Keep at least one question in your quest.")
                        } else {
                            if (onSave(quest.copy(questions = quest.questions.filterNot { it.id == question.id })) &&
                                editingId == question.id
                            ) {
                                loadQuestion(null)
                            }
                        }
                    }) { Text("Delete", color = Color(0xFF9B4339)) }
                }
            }
        }
        AppCard {
            Text(if (editingId == null) "Add a question" else "Edit question", fontSize = 20.sp, fontWeight = FontWeight.Bold)
            AppTextField("Question", questionText, { questionText = it }, placeholder = "Write a question…", minLines = 3)
            Text("Answer choices", fontWeight = FontWeight.SemiBold)
            for (index in 0..3) {
                AppTextField(
                    "Choice ${('A'.code + index).toChar()}",
                    answers[index],
                    { answers[index] = it },
                    placeholder = "Answer choice ${index + 1}",
                )
            }
            Text("Correct answer", fontWeight = FontWeight.SemiBold)
            for (index in 0..3) {
                OutlinedButton(
                    onClick = { correct = index },
                    modifier = Modifier.fillMaxWidth(),
                    colors = ButtonDefaults.outlinedButtonColors(
                        contentColor = if (correct == index) Green else Muted,
                    ),
                ) {
                    Text("${if (correct == index) "✓  " else ""}${('A'.code + index).toChar()} — ${answers[index].ifBlank { "Answer choice ${index + 1}" }}")
                }
            }
            AppTextField("Explanation", note, { note = it }, placeholder = "Explain why this answer is correct…", minLines = 3)
            if (notice.isNotBlank()) NoticeBanner(notice)
            PrimaryButton(if (editingId == null) "Add to quest  →" else "Save changes  →", {
                val cleanAnswers = answers.map(String::trim)
                if (questionText.isBlank() || cleanAnswers.any(String::isEmpty) || note.isBlank()) {
                    onNotice("Fill in the question, all four answers, and the explanation.")
                } else {
                    val updated = Question(
                        id = editingId ?: "question-${System.currentTimeMillis()}",
                        question = questionText.trim(),
                        answers = cleanAnswers,
                        correct = correct,
                        note = note.trim(),
                    )
                    val nextQuestions = if (editingId == null) {
                        quest.questions + updated
                    } else {
                        quest.questions.map { if (it.id == editingId) updated else it }
                    }
                    if (onSave(quest.copy(questions = nextQuestions))) loadQuestion(null)
                }
            })
            if (editingId != null) {
                OutlinedButton(onClick = { loadQuestion(null) }, modifier = Modifier.fillMaxWidth()) {
                    Text("Cancel editing")
                }
            }
        }
    }
}

@Composable
private fun QuizScreen(
    quest: Quest,
    question: Question,
    questionIndex: Int,
    selectedAnswer: Int?,
    score: Int,
    onChoose: (Int) -> Unit,
    onNext: () -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(18.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        AppCard {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Eyebrow("${quest.topic.uppercase()} · ${questionIndex + 1} OF ${quest.questions.size}")
                Text("✳  $score petals", color = Green, fontWeight = FontWeight.Bold, fontSize = 12.sp)
            }
            Text("✿", color = Green, fontSize = 32.sp)
            Eyebrow("QUICK CHECK")
            Text(question.question, fontSize = 22.sp, lineHeight = 29.sp, fontWeight = FontWeight.Bold)
            Text("${quest.description} Choose the best answer to earn petals.", color = Muted, lineHeight = 21.sp)
            question.answers.forEachIndexed { index, answer ->
                val isCorrect = selectedAnswer != null && index == question.correct
                val isWrongSelection = selectedAnswer == index && index != question.correct
                val fill = when {
                    isCorrect -> Mint
                    isWrongSelection -> Color(0xFFF7E9E6)
                    else -> CardWhite
                }
                val textColor = if (isCorrect) Green else Ink
                OutlinedButton(
                    onClick = { onChoose(index) },
                    enabled = selectedAnswer == null,
                    modifier = Modifier.fillMaxWidth(),
                    colors = ButtonDefaults.outlinedButtonColors(
                        containerColor = fill,
                        contentColor = textColor,
                        disabledContainerColor = fill,
                        disabledContentColor = textColor,
                    ),
                    shape = RoundedCornerShape(13.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text("${('A'.code + index).toChar()}.", color = Green, fontWeight = FontWeight.Bold)
                        Spacer(Modifier.width(10.dp))
                        Text(answer, modifier = Modifier.weight(1f), textAlign = TextAlign.Start)
                        if (isCorrect) Text("✓", color = Green, fontWeight = FontWeight.Bold)
                        if (isWrongSelection) Text("×", color = Color(0xFF9B4339), fontWeight = FontWeight.Bold)
                    }
                }
            }
            if (selectedAnswer != null) {
                Text(
                    if (selectedAnswer == question.correct) "Lovely work! +25 petals" else "Not quite — you’ve got this.",
                    color = if (selectedAnswer == question.correct) Green else Color(0xFF9B4339),
                    fontWeight = FontWeight.Bold,
                )
                Text(question.note, color = Muted, lineHeight = 21.sp)
            }
            PrimaryButton(
                if (questionIndex == quest.questions.lastIndex) "Finish quest  →" else "Next question  →",
                onClick = onNext,
                enabled = selectedAnswer != null,
            )
        }
        AppCard(background = Lilac) {
            Text("Mia is learning with you", fontWeight = FontWeight.SemiBold)
            Text("Send her a high five after your quest!", color = Muted, fontSize = 13.sp)
        }
    }
}

@Composable
private fun CompletionScreen(quest: Quest, score: Int, onMoreQuests: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(24.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text("✿", color = Green, fontSize = 56.sp)
        Eyebrow("QUEST COMPLETE · ${quest.topic.uppercase()}")
        Spacer(Modifier.height(12.dp))
        Text("You’re growing beautifully.", fontSize = 27.sp, lineHeight = 34.sp, textAlign = TextAlign.Center, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(10.dp))
        Text(
            "You answered ${score / 25} of ${quest.questions.size} questions correctly and earned $score petals.",
            color = Muted,
            textAlign = TextAlign.Center,
        )
        Spacer(Modifier.height(24.dp))
        AppCard {
            Text("$score petals earned", color = Green, fontSize = 20.sp, fontWeight = FontWeight.Bold)
            Text("${quest.questions.size}/${quest.questions.size} questions explored", color = Muted)
            Text("+1 day streak", color = Muted)
        }
        Spacer(Modifier.height(18.dp))
        PrimaryButton("More quests  →", onMoreQuests)
    }
}

@Composable
private fun RoomsScreen(notice: String, onNotice: (String) -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(18.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Eyebrow("GROW IN GOOD COMPANY")
        Text("Your study rooms", fontSize = 26.sp, fontWeight = FontWeight.Bold)
        Text("Find a focused corner to learn together, share questions, and celebrate little wins.", color = Muted)
        RoomCard("◌", "Lit Circle", "English · Short stories and poems", "3 learners online", Lilac) {
            onNotice("You joined Lit Circle. Your study room is ready!")
        }
        RoomCard("⌘", "Math & Matcha", "Algebra · Practice room", "1 learner online", Peach) {
            onNotice("You joined Math & Matcha. Your study room is ready!")
        }
        AppCard {
            Text("＋", fontSize = 28.sp, color = Green)
            Text("Start a new room", fontSize = 20.sp, fontWeight = FontWeight.Bold)
            Text("Bring your learning circle together around any subject.", color = Muted)
            OutlinedButton(
                onClick = { onNotice("Room creation is coming soon. Invite a friend to get started!") },
                modifier = Modifier.fillMaxWidth(),
            ) { Text("Coming soon") }
        }
        if (notice.isNotBlank()) NoticeBanner(notice)
    }
}

@Composable
private fun FriendsScreen(notice: String, onNotice: (String) -> Unit) {
    val friends = listOf(
        listOf("M", "Mia Chen", "Reading a short story", "860"),
        listOf("J", "Jay Patel", "On a 5-day streak", "720"),
        listOf("S", "Sofia Reyes", "Last seen 2h ago", "540"),
        listOf("A", "Alex Kim", "Learning Algebra", "420"),
    )
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(18.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Eyebrow("YOUR LEARNING CIRCLE")
        Text("Friends make it bloom.", fontSize = 26.sp, fontWeight = FontWeight.Bold)
        Text("Cheer each other on, share a study room, and keep those streaks growing.", color = Muted)
        PrimaryButton("＋  Invite a friend", { onNotice("Your invite link is ready to share!") })
        AppCard {
            Text("Study buddies · 4", fontSize = 19.sp, fontWeight = FontWeight.Bold)
            friends.forEachIndexed { index, friend ->
                if (index > 0) HorizontalDivider(color = Paper)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Surface(
                        modifier = Modifier.size(38.dp),
                        shape = CircleShape,
                        color = listOf(Color(0xFFF0CBBB), Color(0xFF849BB1), Color(0xFFB6A1C9), Color(0xFFE2BC8E))[index],
                    ) {
                        androidx.compose.foundation.layout.Box(contentAlignment = Alignment.Center) {
                            Text(friend[0], fontWeight = FontWeight.Bold, color = Ink)
                        }
                    }
                    Spacer(Modifier.width(10.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(friend[1], fontWeight = FontWeight.SemiBold)
                        Text(friend[2], color = Muted, fontSize = 12.sp)
                    }
                    TextButton(onClick = { onNotice("You sent ${friend[1].substringBefore(" ")} a high five!") }) {
                        Text("✋", fontSize = 18.sp)
                    }
                }
            }
        }
        if (notice.isNotBlank()) NoticeBanner(notice)
    }
}

@Composable
private fun RoomCard(
    icon: String,
    title: String,
    description: String,
    online: String,
    color: Color,
    onJoin: () -> Unit,
) {
    AppCard(background = color) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text(icon, fontSize = 28.sp, color = Green)
            Eyebrow(online.uppercase())
        }
        Text(title, fontSize = 21.sp, fontWeight = FontWeight.Bold)
        Text(description, color = Muted)
        PrimaryButton("Join study room  →", onJoin)
    }
}

@Composable
private fun MiniRoom(
    icon: String,
    title: String,
    subtitle: String,
    background: Color,
    modifier: Modifier = Modifier,
    onClick: () -> Unit,
) {
    Card(
        modifier = modifier,
        onClick = onClick,
        colors = CardDefaults.cardColors(containerColor = background),
        shape = RoundedCornerShape(16.dp),
    ) {
        Column(Modifier.padding(13.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
            Text(icon, color = Green, fontSize = 22.sp)
            Text(title, fontWeight = FontWeight.Bold, fontSize = 14.sp)
            Text(subtitle, color = Muted, fontSize = 11.sp)
        }
    }
}

@Composable
private fun StatCard(
    icon: String,
    value: String,
    label: String,
    background: Color,
    modifier: Modifier = Modifier,
) {
    Card(
        modifier = modifier,
        colors = CardDefaults.cardColors(containerColor = background),
        shape = RoundedCornerShape(15.dp),
    ) {
        Column(
            modifier = Modifier.padding(10.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            Text(icon, color = Green, fontSize = 16.sp)
            Text(value, fontSize = 15.sp, fontWeight = FontWeight.Bold)
            Text(label, color = Muted, fontSize = 8.sp, lineHeight = 10.sp)
        }
    }
}

@Composable
private fun BuddyRow(initial: String, name: String, status: String, petals: String, color: Color) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Surface(modifier = Modifier.size(36.dp), shape = CircleShape, color = color) {
            androidx.compose.foundation.layout.Box(contentAlignment = Alignment.Center) {
                Text(initial, fontWeight = FontWeight.Bold, color = Ink)
            }
        }
        Spacer(Modifier.width(10.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(name, fontWeight = FontWeight.SemiBold)
            Text(status, color = Muted, fontSize = 11.sp)
        }
        Text("✳ $petals", color = Green, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
private fun SectionTitle(title: String, eyebrow: String) {
    Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
        Eyebrow(eyebrow)
        Text(title, fontSize = 20.sp, fontWeight = FontWeight.Bold)
    }
}

@Composable
private fun AppCard(
    modifier: Modifier = Modifier,
    background: Color = CardWhite,
    content: @Composable ColumnScope.() -> Unit,
) {
    Card(
        modifier = modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = background),
        shape = RoundedCornerShape(18.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            content = content,
        )
    }
}

@Composable
private fun AppTextField(
    label: String,
    value: String,
    onValueChange: (String) -> Unit,
    placeholder: String = "",
    password: Boolean = false,
    minLines: Int = 1,
) {
    Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
        Text(label, fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
        OutlinedTextField(
            value = value,
            onValueChange = onValueChange,
            modifier = Modifier.fillMaxWidth(),
            placeholder = { Text(placeholder, color = Muted, fontSize = 13.sp) },
            singleLine = minLines == 1,
            minLines = minLines,
            visualTransformation = if (password) {
                androidx.compose.ui.text.input.PasswordVisualTransformation()
            } else {
                androidx.compose.ui.text.input.VisualTransformation.None
            },
            shape = RoundedCornerShape(12.dp),
        )
    }
}

@Composable
private fun PrimaryButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    Button(
        onClick = onClick,
        enabled = enabled,
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        colors = ButtonDefaults.buttonColors(containerColor = Green),
    ) {
        Text(text, modifier = Modifier.padding(vertical = 5.dp), fontWeight = FontWeight.SemiBold)
    }
}

@Composable
private fun Eyebrow(text: String) {
    Text(text, color = Muted, fontSize = 10.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.sp)
}

@Composable
private fun NoticeBanner(message: String) {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(10.dp),
        color = GreenPale,
    ) {
        Text(message, modifier = Modifier.padding(12.dp), color = Green, fontSize = 13.sp)
    }
}

@Composable
private fun EmptyState(title: String, message: String, action: String, onAction: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Text(title, fontSize = 22.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
        Spacer(Modifier.height(8.dp))
        Text(message, color = Muted, textAlign = TextAlign.Center)
        Spacer(Modifier.height(20.dp))
        PrimaryButton(action, onAction)
    }
}
