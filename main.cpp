#include <iostream>
#include <string>
#include <cctype>
#include <algorithm>

using namespace std;

struct ConversionInput
{
    string number;
    int source;
    int target;
};
ConversionInput getInput()
{
    ConversionInput input;

    cout << "\n=== Number System Converter ===\n"
         << "1. Decimal\n2. Binary\n3. Octal\n"
         << "4. Hexadecimal\n5. Gray Code\n6. BCD\n";

    cout << "Enter number: ";
    cin >> input.number;

    cout << "Source and target (1-6): ";

    if (!(cin >> input.source >> input.target))
    {
        cout << "Invalid input!\n";
        cin.clear();
        cin.ignore(10000, '\n');
        input.source = 0;
        input.target = 0;
    }

    return input;
}

bool isValid(string n, int source)
{
    for (char c : n)
    {
        if (source == 1 && !isdigit(c))
            return false;
        if (source == 2 && c != '0' && c != '1')
            return false;
        if (source == 3 && (c < '0' || c > '7'))
            return false;
        if (source == 4 && !isxdigit(c))
            return false;
        if (source == 5 && c != '0' && c != '1')
            return false;
        if (source == 6 && (c < '0' || c > '9'))
            return false;
    }
    if (source == 6)
    {
        if (n.length() % 4 != 0)
            return false;

        for (int i = 0; i < n.length(); i += 4)
        {
            if (n.substr(i, 4) > "1001")
                return false;
        }
    }
    return !n.empty();
}

string decimalToBCD(string decimal)
{
    string bcd = "";

    string binary[] = {
        "0000", "0001", "0010", "0011", "0100",
        "0101", "0110", "0111", "1000", "1001"};

    for (char c : decimal)
        bcd += binary[c - '0'];

    return bcd;
}

long long bcdToDecimal(string bcd)
{
    long long result = 0;

    for (int i = 0; i < bcd.length(); i += 4)
    {
        int digit = 0;

        for (int j = 0; j < 4; j++)
            digit = digit * 2 + (bcd[i + j] - '0');

        result = result * 10 + digit;
    }

    return result;
}

string binaryToGray(string binary)
{
    string gray = "";
    gray += binary[0];

    for (int i = 1; i < binary.length(); i++)
    {
        gray += (binary[i - 1] == binary[i]) ? '0' : '1';
    }

    return gray;
}
string grayToBinary(string gray)
{
    string binary = "";
    binary += gray[0];

    for (int i = 1; i < gray.length(); i++)
    {
        binary += (binary[i - 1] == gray[i]) ? '0' : '1';
    }

    return binary;
}

long long toDecimal(string n, int source)
{
    long long result = 0;
    int base = (source == 1 ? 10 : source == 2 ? 2
                               : source == 3   ? 8
                                               : 16);

    for (char c : n)
    {
        c = toupper(c);
        int digit = isdigit(c) ? c - '0' : c - 'A' + 10;
        result = result * base + digit;
    }

    return result;
}
string fromDecimal(long long n, int target)
{
    if (n == 0)
        return "0";

    string digits = "0123456789ABCDEF";
    string result;
    int base = (target == 1 ? 10 : target == 2 ? 2
                               : target == 3   ? 8
                                               : 16);

    while (n > 0)
    {
        result += digits[n % base];
        n /= base;
    }

    reverse(result.begin(), result.end());
    return result;
}

string convert(string number, int source, int target)
{
    long long decimal;

    if (source == 5)
        decimal = toDecimal(grayToBinary(number), 2);
    else if (source == 6)
        decimal = bcdToDecimal(number);
    else
        decimal = toDecimal(number, source);

    if (target == 5)
        return binaryToGray(fromDecimal(decimal, 2));

    if (target == 6)
        return decimalToBCD(to_string(decimal));

    return fromDecimal(decimal, target);
}

int main()
{
    char again = 'y';

    while (again == 'y' || again == 'Y')
    {

        ConversionInput input = getInput();

        if (input.source < 1 || input.source > 6 ||
            input.target < 1 || input.target > 6 ||
            !isValid(input.number, input.source))
        {

            cout << "Invalid input!\n";
        }
        else
        {
            cout << "Result: "
                 << convert(input.number, input.source, input.target)
                 << endl;
        }

        cout << "\nConvert another number? (y/n): ";
        cin >> again;
    }

    cout << "Thanks for using the converter!\n";

    return 0;
}
