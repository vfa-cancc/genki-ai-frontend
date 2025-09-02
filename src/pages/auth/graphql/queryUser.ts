export const queryUser = `query getUser {
    user {
        data {
        email
        fullName
        groups {
            code
            id
            isActive
            name
            plan {
            id
            maximumFileSize
            maximumFilesPerDay
            maximumFilesPerUser
            maximumQuestionLength
            maximumQuestions
            plan
            }
        }
        id
        isActive
        role
        }
        error
        message
        statusCode
    }
}`;
