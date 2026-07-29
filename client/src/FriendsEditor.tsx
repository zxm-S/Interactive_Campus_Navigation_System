// TODO: Implement FriendsEditor
import React, { ChangeEvent, Component } from 'react';
import { USERS } from './users';

type FriendsEditorProps = {
  // The current friend list.
  friends: string[];
  // Callback to update the friend list on the server.
  onUpdateFriends: (newFriends: string[]) => void;
};

type FriendsEditorState = {
  newFriend: string;
};

export class FriendsEditor extends Component<FriendsEditorProps, FriendsEditorState> {
  constructor(props: FriendsEditorProps) {
    super(props);
    this.state = { newFriend: '' };
  }

  doHandleInputChangeClick = (evt: ChangeEvent<HTMLInputElement>): void => {
    this.setState({ newFriend: evt.target.value });
  }

  doAddFriendClick = (): void => {
    if (this.state.newFriend && !this.props.friends.includes(this.state.newFriend)) {
      const updatedFriends = this.props.friends.concat(this.state.newFriend);
      this.props.onUpdateFriends(updatedFriends);
      this.setState({ newFriend: '' });
    }
  }

  doRemoveFriendClick = (friend: string): void => {
    const updatedFriends = this.props.friends.filter(f => f !== friend);
    this.props.onUpdateFriends(updatedFriends);
  }

  doToggleFriendClick = (friend: string): void => {
    if (this.props.friends.includes(friend)) {
      this.props.onUpdateFriends(this.props.friends.filter(f => f !== friend));
    } else {
      this.props.onUpdateFriends(this.props.friends.concat(friend));
    }
  }

  renderFriendList = (): JSX.Element => {
    const listItems: JSX.Element[] = [];
    for (const friend of USERS) {
      listItems.push(
        <li key={friend}>
          {friend}{' '}
          <button onClick={() => this.doToggleFriendClick(friend)}>
            {this.props.friends.includes(friend) ? "Unfriend" : "Friend"}
          </button>
        </li>
      );
    }
    return <ul>{listItems}</ul>;
  }

  render = (): JSX.Element => {
    return (
      <div className="friends-editor">
        <h2>Friends</h2>
        {this.renderFriendList()};
      </div>
    );
  }
}
