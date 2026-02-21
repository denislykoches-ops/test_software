def count_vowels(string):
    VOWELS = 'aeiou'
    count = 0
    for char in string.lower():
        if char in VOWELS:
            count += 1

    return count

print(count_vowels('AECWFJWOF'))
w




