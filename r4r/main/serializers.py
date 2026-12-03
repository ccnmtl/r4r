from django.contrib.auth.models import User
from r4r.main.models import (
    Course, Team, Hospital, Prompt, Media, Question, Quiz, Round
)
from rest_framework import serializers
from r4r.main.utils import fetch_courseworks_data, get_ll
from re import match, search


class PromptSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = Prompt
        fields = '__all__'


class TeamSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = Team
        fields = '__all__'


class TeamRefSerializer(serializers.HyperlinkedModelSerializer):
    members = serializers.SerializerMethodField('get_members')

    def get_members(self, instance):
        return [
            f'{user['url']}: {user['username']}'
            for user in UserSerializer(
                instance.members,
                many=True,
                context=self.context).data]

    class Meta:
        model = Team
        fields = ['url', 'number', 'members']


class CourseListSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = Course
        fields = [
            'url', 'id', 'title', 'code', 'courseworks', 'created_at',
            'details', 'is_active'
        ]


class HospitalSerializer(serializers.HyperlinkedModelSerializer):
    team = serializers.SerializerMethodField('get_team')

    class Meta:
        model = Hospital
        fields = ['url', 'title', 'head', 'course', 'team']

    def get_prompt(self, instance):
        return PromptSerializer(
            get_ll(instance.head), many=True, context=self.context).data

    def get_team(self, instance):
        return TeamRefSerializer(
            Team.objects.filter(hospital=instance),
            many=True,
            context=self.context).data


class HospitalBriefSerializer(serializers.ModelSerializer):
    class Meta:
        model = Hospital
        fields = ['id', 'title']


class CourseDetailSerializer(serializers.HyperlinkedModelSerializer):
    hospitals = serializers.SerializerMethodField('get_hospitals')

    def get_hospitals(self, instance):
        return HospitalSerializer(
            instance.hospital_set.all(),
            many=True,
            context=self.context).data

    class Meta:
        model = Course
        fields = [
            'url', 'title', 'code', 'courseworks', 'is_active', 'created_at',
            'details', 'instructors', 'hospitals'
        ]

    def validate_courseworks(self, value):
        """
        Check that the course exists in CourseWorks
        """
        data = fetch_courseworks_data(
            f'courses/{value}')
        if data is None:
            raise serializers.ValidationError("Course ID not found")
        data_2 = fetch_courseworks_data(
            f'courses/{value}/enrollments')
        if data_2 is None:
            raise serializers.ValidationError("Course Enrollments not found")
        return value

    def generate_team(self, group_id, number, hospital):
        members = []
        team_data = fetch_courseworks_data(f'groups/{group_id}/users')
        member_data = map(lambda user: user['login_id'], team_data)
        for member in member_data:
            members.append(User.objects.get(username=member))
        team = Team.objects.create(
            hospital=hospital, number=number)
        team.members.set(members)
        team.save()

    def create(self, validated_data):
        course = super().create(validated_data)

        courseworks = course.courseworks
        course_data = fetch_courseworks_data(
            f'courses/{courseworks}')
        if course.title == '':
            course.title = course_data['name']
        if course.code == '':
            course.code = course_data['course_code']
        course.save()

        enrollments = fetch_courseworks_data(
            f'courses/{courseworks}/enrollments')

        roster = []

        for enrollment in enrollments:
            if enrollment['enrollment_state'] == "active":
                user_data = enrollment['user']
                (last, first) = user_data['sortable_name'].split(', ')
                is_staff = 'student' not in enrollment['role'].lower()
                (user, _) = User.objects.get_or_create(
                    username=user_data['login_id'],
                    defaults={
                        'first_name': first,
                        'last_name': last,
                        'email': f'{user_data['login_id']}@columbia.edu',
                        'is_staff': is_staff})
                if is_staff:
                    course.instructors.add(user)
                else:
                    roster.append(user)

        group_data = fetch_courseworks_data(
            f'courses/{courseworks}/groups')
        filtered_groups = filter(
            lambda group: match(r'^team *\d+', group['name'].lower().strip()),
            group_data)
        teams = map(lambda group: (
            group['id'],
            search(r'\d+$', group['name']).group()),
            filtered_groups)

        for title in ['Medicine']:
            hospital = Hospital.objects.create(title=title, course=course)

            for (group_id, number) in teams:
                self.generate_team(group_id, number, hospital)
        return course


class UserSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = User
        fields = ['url', 'id', 'username', 'first_name', 'last_name', 'email',
                  'is_staff']


class MediaSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = Media
        fields = ['id', 'title', 'upload', 'upload_date']

    def ensure_title(self, instance):
        # I don't want to require users to think up a title, but there needs to
        # be a searchable name for the selection.
        if not instance.title or instance.title == '':
            # Get the last segment of url, before the filetype
            instance.title = search(
                r'[^\/]+(?=\.\w+$)', instance.upload.name)[0]
        instance.save()

    def create(self, validated_data):
        media = super().create(validated_data)
        self.enforce_unique_title(media)
        return media

    def update(self, instance, validated_data):
        media = super().update(instance, validated_data)
        self.enforce_unique_title(media)
        return media


class QuestionSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = Question
        fields = ['id', 'detail', 'options', 'answer', 'value', 'media']


class QuizSerializer(serializers.HyperlinkedModelSerializer):
    questions = serializers.SerializerMethodField('get_questions')

    def get_questions(self, instance):
        return QuestionSerializer(
            instance.quiz_set.all(),
            many=True,
            context=self.context).data

    class Meta:
        model = Quiz
        fields = ['id', 'questions']

    def validate_questions(self, value):
        questions = []
        for data in value:
            question = Question.objects.get_or_create(id=data['id'])
            questions.append(question)
        return questions


class RoundSerializer(serializers.HyperlinkedModelSerializer):
    team = serializers.SerializerMethodField('get_team')

    def get_team(self, instance):
        return instance.team.number

    class Meta:
        model = Round
        fields = ['id', 'team', 'prompt']
